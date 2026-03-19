import logging
import os
import asyncio
from typing import Optional, Dict, Any
import redis.asyncio as redis
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker, select

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
POSTGRES_URL = os.getenv("POSTGRES_URL", "postgresql+asyncpg://alphabot:alphabot123@localhost:5432/alphabot")


class PortfolioManager:
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.engine = create_async_engine(POSTGRES_URL, echo=False)
        self.SessionLocal = async_sessionmaker(self.engine, class_=AsyncSession, expire_on_commit=False)
        
        self.equity = 10000.0
        self.realized_pnl = 0.0
        self.daily_pnl = 0.0
    
    async def init(self):
        self.redis_client = await redis.from_url(REDIS_URL, decode_responses=True)
    
    async def get_positions(self) -> list:
        async with self.SessionLocal() as session:
            result = await session.execute(
                select("position").where("status = 'open'")
            )
            return []
    
    async def update_position(self, position_id: str, current_price: float):
        unrealized_pnl = 0.0
        
        if self.redis_client:
            await self.redis_client.hset(
                f"position:{position_id}",
                mapping={
                    "current_price": str(current_price),
                    "unrealized_pnl": str(unrealized_pnl)
                }
            )
    
    async def calculate_unrealized_pnl(self, position_id: str, entry_price: float, 
                                        current_price: float, side: str, size: float) -> float:
        if side == 'buy':
            return (current_price - entry_price) * size
        else:
            return (entry_price - current_price) * size
    
    async def close_position(self, position_id: str, exit_price: float, pnl: float):
        self.realized_pnl += pnl
        self.daily_pnl += pnl
        
        if self.redis_client:
            await self.redis_client.xadd("positions:updates", {
                "position_id": position_id,
                "action": "close",
                "pnl": str(pnl)
            })
    
    async def get_portfolio_summary(self) -> Dict[str, Any]:
        return {
            "total_equity": self.equity + self.realized_pnl + self.daily_pnl,
            "daily_pnl": self.daily_pnl,
            "realized_pnl": self.realized_pnl,
            "unrealized_pnl": 0.0,
            "margin_used": 0.0,
            "margin_available": self.equity,
            "open_positions_count": 0
        }
    
    async def run(self):
        await self.init()
        logger.info("Portfolio Manager started")
        
        while True:
            try:
                await asyncio.sleep(5)
            except Exception as e:
                logger.error(f"Error in portfolio manager: {e}")
                await asyncio.sleep(5)


async def main():
    manager = PortfolioManager()
    await manager.run()

if __name__ == "__main__":
    asyncio.run(main())