from fastapi import APIRouter, Depends, HTTPException, status

from .. import schemas
from ..auth import verify_credentials, create_access_token
from ..api_key import get_api_key

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, _api_key: str = Depends(get_api_key)):
    if not verify_credentials(payload.username, payload.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    token = create_access_token(subject=payload.username)
    return schemas.TokenResponse(access_token=token)
