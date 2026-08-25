import os
from dotenv import load_dotenv
if os.path.exists(".env"):
    load_dotenv()
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import inspect, text
from app.limiter import limiter
from contextlib import asynccontextmanager

# FIX 1: Change relative imports to absolute package imports
from app.database import Base, engine, SessionLocal
from app import models
from app.seed_data import DEFAULT_PRODUCTS
from app.routers import products, orders, auth, payments
from app.api_key import get_api_key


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

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Run database setup and migrations on startup
    print("LOG: Starting database setup...")
    try:
        Base.metadata.create_all(bind=engine)
        ensure_product_colors_column()
        ensure_product_images_column()
        seed_products_if_empty()
        backfill_product_colors()
        backfill_product_images()
        print("LOG: Database setup completed successfully.")
    except Exception as e:
        print(f"ERROR: Database initialization failed: {e}")
        import traceback
        traceback.print_exc()
        # Do not raise to prevent crashing if DB is temporarily down,
        # or raise depending on your preference. We raise to let GCP know it failed.
        raise e
    yield

# FIX 2: Move blocking database processes into a lifespan/startup event
# Conditionally enable Swagger/Redoc docs in local dev
is_dev = "localhost" in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
docs_url = "/docs" if is_dev else None
redoc_url = "/redoc" if is_dev else None
openapi_url = "/openapi.json" if is_dev else None

app = FastAPI(
    title="Good Bones API",
    docs_url=docs_url,
    redoc_url=redoc_url,
    openapi_url=openapi_url,
    lifespan=lifespan
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
app.mount("/api/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")


allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
allowed_origins = [o.strip() for o in allowed_origins]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-API-Key"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(payments.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    # Cloud Run passes the port dynamically via the PORT environment variable (default to 8000)
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port)