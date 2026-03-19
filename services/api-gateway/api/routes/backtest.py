import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db.database import get_db
from db.models import Backtest as BacktestModel
from core.models import BacktestCreate, BacktestResponse

router = APIRouter()


@router.post("/run")
async def run_backtest(backtest_data: BacktestCreate, db: AsyncSession = Depends(get_db)):
    backtest = BacktestModel(
        strategy_id=backtest_data.strategy_id,
        start_date=backtest_data.start_date,
        end_date=backtest_data.end_date,
        initial_balance=backtest_data.initial_balance,
        status="running"
    )
    db.add(backtest)
    await db.commit()
    await db.refresh(backtest)
    return {"job_id": str(backtest.id), "status": "running"}


@router.get("/{job_id}/status")
async def get_backtest_status(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BacktestModel).where(BacktestModel.id == job_id))
    backtest = result.scalar_one_or_none()
    if not backtest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Backtest not found")
    return {"job_id": str(backtest.id), "status": backtest.status}


@router.get("/{job_id}/results")
async def get_backtest_results(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BacktestModel).where(BacktestModel.id == job_id))
    backtest = result.scalar_one_or_none()
    if not backtest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Backtest not found")
    return {
        "job_id": str(backtest.id),
        "final_balance": float(backtest.final_balance or 0),
        "total_return": float(backtest.total_return or 0),
        "sharpe_ratio": float(backtest.sharpe_ratio or 0),
        "max_drawdown": float(backtest.max_drawdown or 0),
        "win_rate": float(backtest.win_rate or 0),
        "profit_factor": float(backtest.profit_factor or 0),
        "total_trades": backtest.total_trades
    }


@router.get("/list")
async def list_backtests(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BacktestModel).order_by(BacktestModel.created_at.desc()).limit(20))
    backtests = result.scalars().all()
    return {
        "backtests": [
            {
                "id": str(b.id),
                "strategy_id": str(b.strategy_id),
                "status": b.status,
                "created_at": b.created_at.isoformat()
            }
            for b in backtests
        ]
    }