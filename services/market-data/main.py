import asyncio
import logging
import os
from datetime import datetime
from typing import Dict, Optional
import aiohttp
import ccxt
import pandas as pd
import redis.asyncio as redis
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
POSTGRES_URL = os.getenv("POSTGRES_URL", "postgresql+asyncpg://alphabot:alphabot123@localhost:5432/alphabot")

exchange_instances: Dict[str, ccxt.Exchange] = {}
active_subscriptions: Dict[str, set] = {}
redis_client: Optional[redis.Redis] = None


class MarketDataService:
    def __init__(self):
        self.engine = create_async_engine(POSTGRES_URL, echo=False)
        self.SessionLocal = async_sessionmaker(self.engine, class_=AsyncSession, expire_on_commit=False)
    
    async def init_redis(self):
        global redis_client
        redis_client = await redis.from_url(REDIS_URL, decode_responses=True)
    
    def get_exchange(self, exchange_name: str, api_key: str = None, secret: str = None) -> ccxt.Exchange:
        if exchange_name not in exchange_instances:
            exchange_class = getattr(ccxt, exchange_name)
            exchange_instances[exchange_name] = exchange_class({
                'enableRateLimit': True,
                'apiKey': api_key or '',
                'secret': secret or '',
            })
        return exchange_instances[exchange_name]
    
    async def fetch_ohlcv(self, exchange_name: str, symbol: str, timeframe: str = '1m', limit: int = 100):
        exchange = self.get_exchange(exchange_name)
        try:
            ohlcv = await exchange.fetch_ohlcv(symbol, timeframe, limit=limit)
            df = pd.DataFrame(ohlcv, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume'])
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
            return df.to_dict('records')
        except Exception as e:
            logger.error(f"Error fetching OHLCV from {exchange_name}: {e}")
            return []
    
    async def publish_candles(self, exchange: str, symbol: str, timeframe: str, candles: list):
        if redis_client:
            stream_key = f"market-data:candles:{exchange}:{symbol}:{timeframe}"
            for candle in candles:
                await redis_client.xadd(stream_key, {
                    'time': str(candle['timestamp']),
                    'open': str(candle['open']),
                    'high': str(candle['high']),
                    'low': str(candle['low']),
                    'close': str(candle['close']),
                    'volume': str(candle['volume'])
                })
    
    async def fetch_ticker(self, exchange_name: str, symbol: str):
        exchange = self.get_exchange(exchange_name)
        try:
            ticker = await exchange.fetch_ticker(symbol)
            return {
                'symbol': symbol,
                'last': ticker.get('last'),
                'bid': ticker.get('bid'),
                'ask': ticker.get('ask'),
                'volume': ticker.get('baseVolume'),
                'timestamp': ticker.get('timestamp')
            }
        except Exception as e:
            logger.error(f"Error fetching ticker from {exchange_name}: {e}")
            return None
    
    async def fetch_orderbook(self, exchange_name: str, symbol: str, limit: int = 20):
        exchange = self.get_exchange(exchange_name)
        try:
            orderbook = await exchange.fetch_order_book(symbol, limit)
            return orderbook
        except Exception as e:
            logger.error(f"Error fetching orderbook from {exchange_name}: {e}")
            return None
    
    async def subscribe_to_websocket(self, exchange_name: str, symbol: str, channels: list):
        key = f"{exchange_name}:{symbol}"
        if key not in active_subscriptions:
            active_subscriptions[key] = set()
        active_subscriptions[key].update(channels)
        logger.info(f"Subscribed to {channels} for {key}")
    
    async def run(self):
        await self.init_redis()
        logger.info("Market Data Service started")
        
        while True:
            try:
                for exchange_name in ['binance']:
                    for symbol in ['BTC/USDT', 'ETH/USDT']:
                        candles = await self.fetch_ohlcv(exchange_name, symbol, '1m', 100)
                        if candles:
                            await self.publish_candles(exchange_name, symbol, '1m', candles[-1:])
                
                await asyncio.sleep(60)
            except Exception as e:
                logger.error(f"Error in market data loop: {e}")
                await asyncio.sleep(5)


async def main():
    service = MarketDataService()
    await service.run()

if __name__ == "__main__":
    asyncio.run(main())