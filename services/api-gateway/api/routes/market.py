from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db.database import get_db
from core.models import Exchange, Timeframe
from db.models import Candle
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/candles")
async def get_candles(
    exchange: Exchange,
    symbol: str,
    timeframe: Timeframe,
    limit: int = 100,
    start_time: datetime = None,
    end_time: datetime = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(Candle).where(
        Candle.exchange == exchange.value,
        Candle.symbol == symbol,
        Candle.timeframe == timeframe.value
    )
    
    if start_time:
        query = query.where(Candle.time >= start_time)
    if end_time:
        query = query.where(Candle.time <= end_time)
    
    query = query.order_by(Candle.time.desc()).limit(limit)
    result = await db.execute(query)
    candles = result.scalars().all()
    
    return {
        "candles": [
            {
                "time": c.time.isoformat(),
                "open": float(c.open),
                "high": float(c.high),
                "low": float(c.low),
                "close": float(c.close),
                "volume": float(c.volume)
            }
            for c in candles
        ]
    }


@router.get("/ticker/{symbol}")
async def get_ticker(symbol: str, exchange: Exchange = Exchange.BINANCE):
    return {
        "symbol": symbol,
        "price": 0.0,
        "volume": 0.0,
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/orderbook/{symbol}")
async def get_orderbook(symbol: str, exchange: Exchange = Exchange.BINANCE, limit: int = 20):
    return {
        "symbol": symbol,
        "bids": [],
        "asks": [],
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/exchanges")
async def list_exchanges():
    return {"exchanges": [e.value for e in Exchange]}


@router.get("/symbols")
async def list_symbols(exchange: Exchange = Exchange.BINANCE):
    return {
        "symbols": ["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT", "XRP/USDT"]
    }