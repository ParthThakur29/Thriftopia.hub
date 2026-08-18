import os
from dotenv import load_dotenv

if os.path.exists(".env"):
    load_dotenv()



from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text

# FIX 1: Change relative imports to absolute package imports
from app.database import Base, engine, SessionLocal
from app import models
from app.seed_data import DEFAULT_PRODUCTS
from app.routers import products, orders, auth, payments
from app.api_key import get_api_key

Base.metadata.create_all(bind=engine)


def ensure_product_colors_column():
    inspector = inspect(engine)
    if "products" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("products")}
    if "colors" in columns:
        return

    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE products ADD COLUMN colors JSON NOT NULL DEFAULT '[]'"))


def ensure_product_images_column():
    inspector = inspect(engine)
    if "products" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("products")}
    if "images" in columns:
        return

    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE products ADD COLUMN images JSON NOT NULL DEFAULT '[]'"))


def seed_products_if_empty():
    db = SessionLocal()
    try:
        if db.query(models.Product).count() == 0:
            for item in DEFAULT_PRODUCTS:
                db.add(models.Product(**item))
            db.commit()
    finally:
        db.close()


def backfill_product_colors():
    default_colors = {item["name"]: item["colors"] for item in DEFAULT_PRODUCTS}
    db = SessionLocal()
    try:
        changed = False
        for product in db.query(models.Product).all():
            if getattr(product, "colors", None):
                continue
            colors = default_colors.get(product.name)
            if colors:
                product.colors = colors
                changed = True
        if changed:
            db.commit()
    finally:
        db.close()


def backfill_product_images():
    db = SessionLocal()
    try:
        changed = False
        for product in db.query(models.Product).all():
            existing = getattr(product, "images", None)
            img = getattr(product, "img", None)
            normalized = []
            if isinstance(existing, list):
                normalized.extend(str(item) for item in existing if item)
            if img and img not in normalized:
                normalized.insert(0, img)
            if normalized != existing:
                product.images = normalized
                changed = True
        if changed:
            db.commit()
    finally:
        db.close()

# FIX 2: Move blocking database processes into a lifespan/startup event
app = FastAPI(title="Good Bones API")

@app.on_event("startup")
def startup_db_setup():
    ensure_product_colors_column()
    ensure_product_images_column()
    seed_products_if_empty()
    backfill_product_colors()
    backfill_product_images()


UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
app.mount("/api/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")


allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(payments.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
