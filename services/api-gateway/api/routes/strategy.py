import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db.database import get_db
from db.models import Strategy as StrategyModel
from core.models import StrategyCreate, StrategyUpdate, StrategyResponse

router = APIRouter()


@router.get("/list")
async def list_strategies(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StrategyModel))
    strategies = result.scalars().all()
    return {"strategies": [StrategyResponse.model_validate(s) for s in strategies]}


@router.post("/create", response_model=StrategyResponse, status_code=status.HTTP_201_CREATED)
async def create_strategy(strategy: StrategyCreate, db: AsyncSession = Depends(get_db)):
    strategy_model = StrategyModel(
        user_id=uuid.UUID("00000000-0000-0000-0000-000000000001"),
        name=strategy.name,
        class_name=strategy.class_name,
        parameters=strategy.parameters,
        exchange=strategy.exchange.value,
        symbol=strategy.symbol,
        timeframe=strategy.timeframe.value
    )
    db.add(strategy_model)
    await db.commit()
    await db.refresh(strategy_model)
    return strategy_model


@router.get("/{strategy_id}", response_model=StrategyResponse)
async def get_strategy(strategy_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StrategyModel).where(StrategyModel.id == strategy_id))
    strategy = result.scalar_one_or_none()
    if not strategy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Strategy not found")
    return strategy


@router.put("/{strategy_id}", response_model=StrategyResponse)
async def update_strategy(strategy_id: uuid.UUID, updates: StrategyUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StrategyModel).where(StrategyModel.id == strategy_id))
    strategy = result.scalar_one_or_none()
    if not strategy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Strategy not found")
    
    if updates.name:
        strategy.name = updates.name
    if updates.parameters:
        strategy.parameters = updates.parameters
    if updates.is_active is not None:
        strategy.is_active = updates.is_active
    
    await db.commit()
    await db.refresh(strategy)
    return strategy


@router.delete("/{strategy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_strategy(strategy_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StrategyModel).where(StrategyModel.id == strategy_id))
    strategy = result.scalar_one_or_none()
    if not strategy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Strategy not found")
    
    await db.delete(strategy)
    await db.commit()


@router.post("/{strategy_id}/activate")
async def activate_strategy(strategy_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StrategyModel).where(StrategyModel.id == strategy_id))
    strategy = result.scalar_one_or_none()
    if not strategy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Strategy not found")
    
    await db.execute(
        "UPDATE strategies SET is_active = FALSE WHERE is_active = TRUE"
    )
    strategy.is_active = True
    await db.commit()
    return {"message": "Strategy activated", "strategy_id": str(strategy_id)}