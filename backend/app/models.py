from sqlalchemy import Column, Integer, String, Boolean, JSON, DateTime, Float
from datetime import datetime, timezone
from .database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    cat = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    sizes = Column(JSON, nullable=False, default=list)
    colors = Column(JSON, nullable=False, default=list)
    img = Column(String, nullable=True)
    images = Column(JSON, nullable=False, default=list)
    outOfStock = Column(Boolean, nullable=False, default=False)


class Order(Base):
    __tablename__ = "orders"

    # Orders use string IDs (Razorpay payment IDs, e.g. "pay_XXXX" or "GB<timestamp>")
    id = Column(String, primary_key=True, index=True)
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    customer = Column(JSON, nullable=False, default=dict)
    items = Column(JSON, nullable=False, default=list)
    subtotal = Column(Float, nullable=False, default=0)
    shipping = Column(Float, nullable=False, default=0)
    total = Column(Float, nullable=False, default=0)
    status = Column(String, nullable=False, default="Paid")
    paymentId = Column(String, nullable=True)
