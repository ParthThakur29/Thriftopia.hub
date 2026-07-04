import os

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine, SessionLocal
from . import models
from .seed_data import DEFAULT_PRODUCTS
from .routers import products, orders, auth

Base.metadata.create_all(bind=engine)


def seed_products_if_empty():
    db = SessionLocal()
    try:
        if db.query(models.Product).count() == 0:
            for item in DEFAULT_PRODUCTS:
                db.add(models.Product(**item))
            db.commit()
    finally:
        db.close()


seed_products_if_empty()

app = FastAPI(title="Good Bones API")

# Allow the React dev server (and any deployed frontend origin) to call this API.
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


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
