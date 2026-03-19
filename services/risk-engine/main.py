import logging
import os
import asyncio
from typing import Dict, Any, Optional
import numpy as np
import pandas as pd
import redis.asyncio as redis
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
POSTGRES_URL = os.getenv("POSTGRES_URL", "postgresql+asyncpg://alphabot:alphabot123@localhost:5432/alphabot")


class RiskConfig:
    max_position_pct = 0.2
    max_daily_loss_pct = 0.05
    max_drawdown_pct = 0.15
    max_concurrent_positions = 5
    max_notional_per_trade = 10000
    margin_usage_limit_pct = 0.8


class RiskEngine:
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.engine = create_async_engine(POSTGRES_URL, echo=False)
        self.SessionLocal = async_sessionmaker(self.engine, class_=AsyncSession, expire_on_commit=False)
        
        self.portfolio_equity = 10000.0
        self.daily_pnl = 0.0
        self.equity_high_water = 10000.0
        self.open_positions_count = 0
    
    async def init(self):
        self.redis_client = await redis.from_url(REDIS_URL, decode_responses=True)
    
    async def validate_signal(self, signal: Dict[str, Any], portfolio_equity: float = None) -> Dict[str, Any]:
        if portfolio_equity:
            self.portfolio_equity = portfolio_equity
        
        result = {
            'approved': False,
            'rejection_reason': None,
            'position_size': 0,
            'reduced_size': False
        }
        
        if self.daily_pnl < -self.portfolio_equity * RiskConfig.max_daily_loss_pct:
            result['rejection_reason'] = 'Daily loss limit exceeded'
            await self._log_risk_event('daily_loss_limit', result['rejection_reason'], 'critical')
            return result
        
        if self.portfolio_equity < self.equity_high_water * (1 - RiskConfig.max_drawdown_pct):
            result['rejection_reason'] = 'Max drawdown limit exceeded'
            await self._log_risk_event('max_drawdown', result['rejection_reason'], 'critical')
            return result
        
        if self.open_positions_count >= RiskConfig.max_concurrent_positions:
            result['rejection_reason'] = 'Max concurrent positions reached'
            return result
        
        position_size = await self.calculate_position_size(signal)
        
        if position_size > self.portfolio_equity * RiskConfig.max_position_pct:
            position_size = self.portfolio_equity * RiskConfig.max_position_pct
            result['reduced_size'] = True
        
        if position_size > RiskConfig.max_notional_per_trade:
            position_size = RiskConfig.max_notional_per_trade
        
        result['approved'] = True
        result['position_size'] = position_size
        
        return result
    
    async def calculate_position_size(self, signal: Dict[str, Any], method: str = 'atr') -> float:
        risk_pct = 0.01
        risk_per_trade = self.portfolio_equity * risk_pct
        
        if method == 'kelly':
            win_rate = signal.get('win_rate', 0.55)
            avg_win_loss_ratio = signal.get('avg_win_loss_ratio', 1.5)
            kelly_fraction = win_rate - (1 - win_rate) / avg_win_loss_ratio
            position_fraction = 0.25 * max(0, kelly_fraction)
            return self.portfolio_equity * position_fraction
        
        elif method == 'atr':
            atr = signal.get('atr', 1.0)
            atr_multiplier = signal.get('atr_multiplier', 2.0)
            stop_distance = atr * atr_multiplier
            return risk_per_trade / stop_distance if stop_distance > 0 else 0
        
        elif method == 'fixed':
            return risk_per_trade / signal.get('entry_price', 1.0)
        
        return risk_per_trade
    
    def calculate_kelly(self, win_rate: float, win_loss_ratio: float) -> float:
        kelly_fraction = win_rate - (1 - win_rate) / win_loss_ratio
        return 0.25 * max(0, kelly_fraction)
    
    def calculate_stop_loss(self, entry_price: float, side: str, atr: float, atr_multiplier: float = 2.0) -> float:
        stop_distance = atr * atr_multiplier
        if side == 'buy':
            return entry_price - stop_distance
        else:
            return entry_price + stop_distance
    
    def calculate_take_profit(self, entry_price: float, side: str, risk: float, r_multiple: float = 2.0) -> float:
        risk_distance = abs(entry_price - self.calculate_stop_loss(entry_price, side, 0))
        if side == 'buy':
            return entry_price + (risk_distance * r_multiple)
        else:
            return entry_price - (risk_distance * r_multiple)
    
    def monte_carlo_simulation(self, trade_returns: list, n_simulations: int = 10000, n_trades: int = 252) -> Dict:
        results = []
        
        for _ in range(n_simulations):
            sampled = np.random.choice(trade_returns, size=n_trades, replace=True)
            equity_curve = np.cumprod(1 + sampled)
            max_dd = self._calculate_max_drawdown(equity_curve)
            results.append({'final_equity': equity_curve[-1], 'max_dd': max_dd})
        
        return {
            'p5_drawdown': np.percentile([r['max_dd'] for r in results], 5),
            'p95_final_equity': np.percentile([r['final_equity'] for r in results], 95),
            'ruin_probability': sum(1 for r in results if r['final_equity'] < 0.5) / n_simulations
        }
    
    def _calculate_max_drawdown(self, equity_curve: np.ndarray) -> float:
        peak = equity_curve[0]
        max_dd = 0
        
        for value in equity_curve:
            if value > peak:
                peak = value
            dd = (peak - value) / peak
            if dd > max_dd:
                max_dd = dd
        
        return max_dd
    
    async def _log_risk_event(self, event_type: str, message: str, severity: str):
        if self.redis_client:
            await self.redis_client.xadd('risk_events', {
                'event_type': event_type,
                'message': message,
                'severity': severity
            })
    
    async def run(self):
        await self.init()
        logger.info("Risk Engine started")
        
        while True:
            try:
                if self.redis_client:
                    signal_data = await self.redis_client.xread({'signals': '0'}, count=1, block=5000)
                    if signal_data:
                        pass
                
                await asyncio.sleep(1)
            except Exception as e:
                logger.error(f"Error in risk engine: {e}")
                await asyncio.sleep(5)


async def main():
    engine = RiskEngine()
    await engine.run()

if __name__ == "__main__":
    asyncio.run(main())