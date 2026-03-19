from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta

from db.database import get_db
from db.models import Position, Order, Trade
from core.models import PortfolioSummary, PositionResponse

router = APIRouter()


@router.get("/summary", response_model=PortfolioSummary)
async def get_portfolio_summary(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Position).where(Position.status == "open"))
    positions = result.scalars().all()
    
    total_equity = 10000.0
    unrealized_pnl = sum(float(p.unrealized_pnl or 0) for p in positions)
    realized_pnl = sum(float(p.realized_pnl or 0) for p in positions)
    
    return PortfolioSummary(
        total_equity=total_equity + unrealized_pnl,
        daily_pnl=0.0,
        daily_pnl_pct=0.0,
        unrealized_pnl=unrealized_pnl,
        realized_pnl=realized_pnl,
        margin_used=0.0,
        margin_available=total_equity,
        open_positions_count=len(positions)
    )


@router.get("/positions")
async def get_positions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Position).where(Position.status == "open"))
    positions = result.scalars().all()
    return {"positions": [PositionResponse.model_validate(p) for p in positions]}


@router.get("/positions/{position_id}")
async def get_position(position_id: str, db: AsyncSession = Depends(get_db)):
    return {"position_id": position_id}


@router.get("/trades")
async def get_trades(
    limit: int = 50,
    offset: int = 0,
    symbol: str = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(Trade)
    if symbol:
        query = query.where(Trade.symbol == symbol)
    query = query.order_by(Trade.executed_at.desc()).limit(limit).offset(offset)
    result = await db.execute(query)
    trades = result.scalars().all()
    return {"trades": [{"id": str(t.id), "symbol": t.symbol, "side": t.side, "pnl": float(t.pnl or 0)} for t in trades]}


@router.get("/pnl/daily")
async def get_daily_pnl(days: int = 30, db: AsyncSession = Depends(get_db)):
    return {"pnl": []}