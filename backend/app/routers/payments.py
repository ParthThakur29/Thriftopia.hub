import hashlib
import hmac
import os

import razorpay
from fastapi import APIRouter, Depends, HTTPException, status

from .. import schemas
from ..api_key import get_api_key

router = APIRouter(tags=["payments"])


def _get_razorpay_client() -> razorpay.Client:
    key_id = os.getenv("RAZORPAY_KEY_ID")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET")
    if not key_id or not key_secret:
        raise HTTPException(status_code=500, detail="Razorpay credentials are not configured")
    key_id = key_id.strip().lstrip("\ufeff")
    key_secret = key_secret.strip().lstrip("\ufeff")
    return razorpay.Client(auth=(key_id, key_secret))


def _is_auth_failure(error: Exception) -> bool:
    message = str(error).lower()
    return "authentication failed" in message or "invalid api key" in message or "unauthorized" in message


@router.post("/api/create-order", response_model=schemas.RazorpayOrderCreateResponse)
def create_razorpay_order(
    payload: schemas.RazorpayOrderCreateRequest,
    _api_key: str = Depends(get_api_key)
):
    if payload.amount < 100:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Amount must be at least 100 paise")

    client = _get_razorpay_client()
    order_payload = {
        "amount": payload.amount,
        "currency": payload.currency,
        "receipt": payload.receipt or f"rcpt_{payload.amount}",
    }

    try:
        order = client.order.create(data=order_payload)
    except razorpay.errors.BadRequestError as error:
        if _is_auth_failure(error):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Razorpay authentication failed") from error
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(error)) from error
    except (razorpay.errors.GatewayError, razorpay.errors.ServerError) as error:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create Razorpay order") from error

    return {
        "order_id": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
    }


@router.post("/api/verify-payment", response_model=schemas.RazorpayPaymentVerificationResponse)
def verify_payment_signature(
    payload: schemas.RazorpayPaymentVerificationRequest,
    _api_key: str = Depends(get_api_key)
):
    if not payload.razorpay_order_id or not payload.razorpay_payment_id or not payload.razorpay_signature:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing Razorpay payment fields")

    key_secret = os.getenv("RAZORPAY_KEY_SECRET")
    if not key_secret:
        raise HTTPException(status_code=500, detail="Razorpay credentials are not configured")
    key_secret = key_secret.strip().lstrip("\ufeff")
    signed_payload = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode("utf-8")
    expected_signature = hmac.new(key_secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()

    if not hmac.compare_digest(expected_signature, payload.razorpay_signature):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Payment signature mismatch")

    return {"success": True}