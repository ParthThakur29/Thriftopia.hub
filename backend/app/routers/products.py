from typing import List
from pathlib import Path
import secrets

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..auth import require_admin
from ..api_key import get_api_key

router = APIRouter(prefix="/api/products", tags=["products"])

UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
ALLOWED_IMAGE_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


@router.get("", response_model=List[schemas.ProductOut])
def list_products(
    db: Session = Depends(get_db),
    _api_key: str = Depends(get_api_key)
):
    """Public — the storefront reads the live product list from here."""
    return db.query(models.Product).all()


@router.post("", response_model=schemas.ProductOut, status_code=201)
def create_product(
    product: schemas.ProductCreate,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.post("/upload-image")
async def upload_product_image(
    image: UploadFile = File(...),
    _admin: str = Depends(require_admin),
):
    if image.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, and WEBP images are allowed")

    file_ext = ALLOWED_IMAGE_TYPES[image.content_type]
    safe_stem = Path(image.filename or "product").stem
    safe_stem = "".join(c for c in safe_stem if c.isalnum() or c in {"-", "_"})[:50] or "product"
    file_name = f"{safe_stem}-{secrets.token_hex(8)}{file_ext}"

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    file_path = UPLOADS_DIR / file_name

    data = await image.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size must be 8MB or less")

    with open(file_path, "wb") as f:
        f.write(data)

    return {"imageUrl": f"/api/uploads/{file_name}"}


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(
    product_id: int,
    product: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    for key, value in product.model_dump().items():
        setattr(db_product, key, value)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.patch("/{product_id}/toggle-stock", response_model=schemas.ProductOut)
def toggle_stock(
    product_id: int,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db_product.outOfStock = not db_product.outOfStock
    db.commit()
    db.refresh(db_product)
    return db_product


@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(db_product)
    db.commit()
    return None
