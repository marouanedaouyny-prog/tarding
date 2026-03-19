import logging
import os
import asyncio
from abc import ABC, abstractmethod
from typing import Optional, Dict, Any
import pandas as pd
import numpy as np
import redis.asyncio as redis

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")


class BaseStrategy(ABC):
    name: str = "BaseStrategy"
    
    @abstractmethod
    def compute_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        pass
    
    @abstractmethod
    def generate_signal(self, df: pd.DataFrame) -> Optional[Dict[str, Any]]:
        pass
    
    @abstractmethod
    def get_parameters(self) -> Dict[str, Any]:
        pass


class RSIMeanReversion(BaseStrategy):
    name = "RSI Mean Reversion"
    
    def __init__(self, params: Dict = None):
        self.params = params or {}
        self.rsi_period = self.params.get('rsi_period', 14)
        self.rsi_oversold = self.params.get('rsi_oversold', 30)
        self.rsi_overbought = self.params.get('rsi_overbought', 70)
        self.bb_period = self.params.get('bb_period', 20)
        self.bb_std = self.params.get('bb_std', 2.0)
    
    def compute_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        delta = df['close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=self.rsi_period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=self.rsi_period).mean()
        rs = gain / loss
        df['rsi'] = 100 - (100 / (1 + rs))
        
        df['bb_middle'] = df['close'].rolling(window=self.bb_period).mean()
        bb_std = df['close'].rolling(window=self.bb_period).std()
        df['bb_upper'] = df['bb_middle'] + (bb_std * self.bb_std)
        df['bb_lower'] = df['bb_middle'] - (bb_std * self.bb_std)
        df['bb_position'] = (df['close'] - df['bb_lower']) / (df['bb_upper'] - df['bb_lower'])
        
        return df
    
    def generate_signal(self, df: pd.DataFrame) -> Optional[Dict[str, Any]]:
        if len(df) < self.rsi_period:
            return None
        
        last = df.iloc[-1]
        
        if last['rsi'] < self.rsi_oversold and last['bb_position'] < 0.2:
            return {
                'direction': 'buy',
                'confidence': 1 - (last['rsi'] / 100),
                'metadata': {'rsi': last['rsi'], 'bb_position': last['bb_position']}
            }
        elif last['rsi'] > self.rsi_overbought and last['bb_position'] > 0.8:
            return {
                'direction': 'sell',
                'confidence': (last['rsi'] - 50) / 50,
                'metadata': {'rsi': last['rsi'], 'bb_position': last['bb_position']}
            }
        
        return None
    
    def get_parameters(self) -> Dict[str, Any]:
        return {
            'rsi_period': {'type': 'int', 'min': 7, 'max': 21, 'default': 14},
            'rsi_oversold': {'type': 'int', 'min': 20, 'max': 35, 'default': 30},
            'rsi_overbought': {'type': 'int', 'min': 65, 'max': 80, 'default': 70},
            'bb_period': {'type': 'int', 'min': 10, 'max': 30, 'default': 20},
            'bb_std': {'type': 'float', 'min': 1.5, 'max': 3.0, 'default': 2.0}
        }


class MACDTrendFollow(BaseStrategy):
    name = "MACD Trend Follow"
    
    def __init__(self, params: Dict = None):
        self.params = params or {}
        self.fast = self.params.get('fast', 12)
        self.slow = self.params.get('slow', 26)
        self.signal = self.params.get('signal', 9)
        self.ema_period = self.params.get('ema_period', 50)
    
    def compute_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        ema_fast = df['close'].ewm(span=self.fast, adjust=False).mean()
        ema_slow = df['close'].ewm(span=self.slow, adjust=False).mean()
        df['macd'] = ema_fast - ema_slow
        df['macd_signal'] = df['macd'].ewm(span=self.signal, adjust=False).mean()
        df['macd_histogram'] = df['macd'] - df['macd_signal']
        df['ema_50'] = df['close'].ewm(span=self.ema_period, adjust=False).mean()
        df['volume_sma'] = df['volume'].rolling(20).mean()
        df['volume_ratio'] = df['volume'] / df['volume_sma']
        return df
    
    def generate_signal(self, df: pd.DataFrame) -> Optional[Dict[str, Any]]:
        if len(df) < self.slow:
            return None
        
        last = df.iloc[-1]
        prev = df.iloc[-2]
        
        if prev['macd_histogram'] < 0 and last['macd_histogram'] > 0:
            if last['close'] > last['ema_50'] and last['volume_ratio'] > 1.0:
                return {
                    'direction': 'buy',
                    'confidence': min(1.0, abs(last['macd_histogram']) * 10),
                    'metadata': {'macd': last['macd'], 'ema_50': last['ema_50']}
                }
        elif prev['macd_histogram'] > 0 and last['macd_histogram'] < 0:
            if last['close'] < last['ema_50']:
                return {
                    'direction': 'sell',
                    'confidence': min(1.0, abs(last['macd_histogram']) * 10),
                    'metadata': {'macd': last['macd'], 'ema_50': last['ema_50']}
                }
        
        return None
    
    def get_parameters(self) -> Dict[str, Any]:
        return {
            'fast': {'type': 'int', 'min': 8, 'max': 16, 'default': 12},
            'slow': {'type': 'int', 'min': 20, 'max': 32, 'default': 26},
            'signal': {'type': 'int', 'min': 5, 'max': 15, 'default': 9},
            'ema_period': {'type': 'int', 'min': 30, 'max': 100, 'default': 50}
        }


class BollingerBreakout(BaseStrategy):
    name = "Bollinger Breakout"
    
    def __init__(self, params: Dict = None):
        self.params = params or {}
        self.bb_period = self.params.get('bb_period', 20)
        self.bb_std = self.params.get('bb_std', 2.0)
        self.atr_period = self.params.get('atr_period', 14)
        self.atr_multiplier = self.params.get('atr_multiplier', 2.0)
    
    def compute_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        df['bb_middle'] = df['close'].rolling(window=self.bb_period).mean()
        bb_std = df['close'].rolling(window=self.bb_period).std()
        df['bb_upper'] = df['bb_middle'] + (bb_std * self.bb_std)
        df['bb_lower'] = df['bb_middle'] - (bb_std * self.bb_std)
        
        high_low = df['high'] - df['low']
        high_close = abs(df['high'] - df['close'].shift())
        low_close = abs(df['low'] - df['close'].shift())
        true_range = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)
        df['atr'] = true_range.rolling(window=self.atr_period).mean()
        
        df['bb_width'] = (df['bb_upper'] - df['bb_lower']) / df['bb_middle']
        
        return df
    
    def generate_signal(self, df: pd.DataFrame) -> Optional[Dict[str, Any]]:
        if len(df) < self.bb_period:
            return None
        
        last = df.iloc[-1]
        
        if last['close'] > last['bb_upper'] and last['bb_width'] > 0.02:
            return {
                'direction': 'buy',
                'confidence': min(1.0, last['bb_width'] * 20),
                'metadata': {'bb_width': last['bb_width'], 'atr': last['atr']}
            }
        elif last['close'] < last['bb_lower'] and last['bb_width'] > 0.02:
            return {
                'direction': 'sell',
                'confidence': min(1.0, last['bb_width'] * 20),
                'metadata': {'bb_width': last['bb_width'], 'atr': last['atr']}
            }
        
        return None
    
    def get_parameters(self) -> Dict[str, Any]:
        return {
            'bb_period': {'type': 'int', 'min': 10, 'max': 30, 'default': 20},
            'bb_std': {'type': 'float', 'min': 1.5, 'max': 3.0, 'default': 2.0},
            'atr_period': {'type': 'int', 'min': 7, 'max': 21, 'default': 14},
            'atr_multiplier': {'type': 'float', 'min': 1.0, 'max': 3.0, 'default': 2.0}
        }


STRATEGY_REGISTRY = {
    'RSIMeanReversion': RSIMeanReversion,
    'MACDTrendFollow': MACDTrendFollow,
    'BollingerBreakout': BollingerBreakout
}


class StrategyEngine:
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.active_strategies: Dict[str, Any] = {}
    
    async def init(self):
        self.redis_client = await redis.from_url(REDIS_URL, decode_responses=True)
    
    async def load_strategies(self):
        pass
    
    async def process_candles(self, exchange: str, symbol: str, timeframe: str, candles: list):
        df = pd.DataFrame(candles)
        df.set_index('time', inplace=True)
        
        for strategy_name, strategy in self.active_strategies.items():
            df_with_indicators = strategy.compute_indicators(df.copy())
            signal = strategy.generate_signal(df_with_indicators)
            
            if signal and self.redis_client:
                await self.redis_client.xadd(
                    f'signals:{strategy_name}',
                    {
                        'symbol': symbol,
                        'exchange': exchange,
                        'timeframe': timeframe,
                        'direction': signal['direction'],
                        'confidence': str(signal['confidence']),
                        'metadata': str(signal['metadata'])
                    }
                )
    
    async def run(self):
        await self.init()
        logger.info("Strategy Engine started")
        
        while True:
            try:
                await asyncio.sleep(60)
            except Exception as e:
                logger.error(f"Error in strategy engine: {e}")
                await asyncio.sleep(5)


async def main():
    engine = StrategyEngine()
    await engine.run()

if __name__ == "__main__":
    asyncio.run(main())