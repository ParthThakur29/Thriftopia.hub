from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..auth import require_admin
from ..api_key import get_api_key

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("", response_model=List[schemas.OrderOut])
def list_orders(db: Session = Depends(get_db), _admin: str = Depends(require_admin)):
    """Admin only — the admin dashboard/orders view reads from here."""
    return db.query(models.Order).order_by(models.Order.date.desc()).all()


@router.post("", response_model=schemas.OrderOut, status_code=201)
def create_order(
    order: schemas.OrderCreate,
    db: Session = Depends(get_db),
    _api_key: str = Depends(get_api_key)
):
    """
    Public — called by the storefront right after a successful Razorpay payment,
    so the order lands in the admin panel immediately. No admin auth required
    here since this is the customer-facing checkout flow.
    """
    existing = db.query(models.Order).filter(models.Order.id == order.id).first()
    if existing:
        raise HTTPException(status_code=409, detail="Order with this ID already exists")

    db_order = models.Order(
        id=order.id,
        date=order.date,
        customer=order.customer.model_dump(),
        items=[item.model_dump() for item in order.items],
        subtotal=order.subtotal,
        shipping=order.shipping,
        total=order.total,
        status=order.status,
        paymentId=order.paymentId,
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order


@router.patch("/{order_id}", response_model=schemas.OrderOut)
def update_order_status(
    order_id: str,
    payload: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    db_order.status = payload.status
    db.commit()
    db.refresh(db_order)
    return db_order


@router.delete("/{order_id}", status_code=204)
def delete_order(
    order_id: str,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    db.delete(db_order)
    db.commit()
    return None
