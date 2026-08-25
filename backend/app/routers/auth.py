from fastapi import APIRouter, HTTPException, Request, status
from .. import schemas
from ..auth import verify_credentials, create_access_token
from ..limiter import limiter
router = APIRouter(prefix="/api/auth", tags=["auth"])
@router.post("/login", response_model=schemas.TokenResponse)
@limiter.limit("5/minute")
def login(request: Request, payload: schemas.LoginRequest):
    if not verify_credentials(payload.username, payload.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    token = create_access_token(subject=payload.username)
    return schemas.TokenResponse(access_token=token)
