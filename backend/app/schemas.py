from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# ---------- Products ----------
class ProductBase(BaseModel):
    name: str
    cat: str
    price: float
    sizes: List[str]
    colors: List[str]
    img: Optional[str] = None
    images: List[str] = []
    outOfStock: bool = False


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Orders ----------
class OrderItem(BaseModel):
    id: int
    name: str
    size: str
    color: Optional[str] = None
    qty: int
    price: float


class Customer(BaseModel):
    name: str
    phone: str
    address: str


class OrderCreate(BaseModel):
    id: str
    date: Optional[datetime] = None
    customer: Customer
    items: List[OrderItem]
    subtotal: float
    shipping: float
    total: float
    status: str = "Paid"
    paymentId: Optional[str] = None


class OrderStatusUpdate(BaseModel):
    status: str


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    date: Optional[datetime] = None
    customer: dict
    items: list
    subtotal: float
    shipping: float
    total: float
    status: str
    paymentId: Optional[str] = None


class RazorpayOrderCreateRequest(BaseModel):
    amount: int
    currency: str = "INR"
    receipt: Optional[str] = None


class RazorpayOrderCreateResponse(BaseModel):
    order_id: str
    amount: int
    currency: str


class RazorpayPaymentVerificationRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class RazorpayPaymentVerificationResponse(BaseModel):
    success: bool


# ---------- Auth ----------
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
