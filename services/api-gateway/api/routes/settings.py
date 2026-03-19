import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db.database import get_db
from db.models import APIKey as APIKeyModel
from core.models import APIKeyCreate, APIKeyResponse, Exchange

router = APIRouter()


@router.get("/api-keys", response_model=list[APIKeyResponse])
async def list_api_keys(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(APIKeyModel))
    api_keys = result.scalars().all()
    return api_keys


@router.post("/api-keys", response_model=APIKeyResponse, status_code=status.HTTP_201_CREATED)
async def create_api_key(key_data: APIKeyCreate, db: AsyncSession = Depends(get_db)):
    api_key = APIKeyModel(
        user_id=uuid.UUID("00000000-0000-0000-0000-000000000001"),
        exchange=key_data.exchange.value,
        label=key_data.label,
        api_key_enc=key_data.api_key,
        api_secret_enc=key_data.api_secret,
        passphrase_enc=key_data.passphrase,
        is_testnet=key_data.is_testnet,
        permissions=key_data.permissions
    )
    db.add(api_key)
    await db.commit()
    await db.refresh(api_key)
    return APIKeyResponse(
        id=api_key.id,
        user_id=api_key.user_id,
        exchange=Exchange(api_key.exchange),
        label=api_key.label,
        is_testnet=api_key.is_testnet,
        permissions=api_key.permissions,
        created_at=api_key.created_at
    )


@router.delete("/api-keys/{key_id}")
async def delete_api_key(key_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(APIKeyModel).where(APIKeyModel.id == key_id))
    api_key = result.scalar_one_or_none()
    if not api_key:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="API key not found")
    await db.delete(api_key)
    await db.commit()
    return {"message": "API key deleted"}


@router.get("/config")
async def get_config():
    return {
        "timezone": "UTC",
        "currency": "USDT",
        "testnet": False
    }


@router.put("/config")
async def update_config(config: dict):
    return {"message": "Config updated", "config": config}