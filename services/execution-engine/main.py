import logging
import os
import asyncio
import uuid
from typing import Dict, Any, Optional
import ccxt
import redis.asyncio as redis
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
POSTGRES_URL = os.getenv("POSTGRES_URL", "postgresql+asyncpg://alphabot:alphabot123@localhost:5432/alphabot")
MASTER_ENCRYPTION_KEY = os.getenv("MASTER_ENCRYPTION_KEY", "")


class ExecutionEngine:
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.engine = create_async_engine(POSTGRES_URL, echo=False)
        self.SessionLocal = async_sessionmaker(self.engine, class_=AsyncSession, expire_on_commit=False)
        self.exchanges: Dict[str, ccxt.Exchange] = {}
        self.active_orders: Dict[str, Dict] = {}
    
    async def init(self):
        self.redis_client = await redis.from_url(REDIS_URL, decode_responses=True)
    
    def get_exchange(self, exchange_name: str, api_key: str = None, secret: str = None) -> ccxt.Exchange:
        if exchange_name not in self.exchanges:
            exchange_class = getattr(ccxt, exchange_name)
            self.exchanges[exchange_name] = exchange_class({
                'enableRateLimit': True,
                'apiKey': api_key or '',
                'secret': secret or '',
            })
        return self.exchanges[exchange_name]
    
    async def place_order(self, exchange: str, symbol: str, side: str, order_type: str, 
                         quantity: float, price: float = None, stop_loss: float = None, 
                         take_profit: float = None) -> Dict[str, Any]:
        order_id = str(uuid.uuid4())
        
        try:
            exchange_obj = self.get_exchange(exchange)
            
            order_params = {}
            if stop_loss:
                order_params['stopLoss'] = stop_loss
            if take_profit:
                order_params['takeProfit'] = take_profit
            
            if order_type == 'market':
                result = await exchange_obj.create_order(symbol, 'market', side, quantity, None, order_params)
            elif order_type == 'limit':
                result = await exchange_obj.create_order(symbol, 'limit', side, quantity, price, order_params)
            else:
                result = await exchange_obj.create_order(symbol, order_type, side, quantity, price, order_params)
            
            self.active_orders[order_id] = {
                'exchange_order_id': result.get('id'),
                'symbol': symbol,
                'side': side,
                'status': 'open',
                'quantity': quantity,
                'filled_quantity': 0
            }
            
            if self.redis_client:
                await self.redis_client.xadd('orders:updates', {
                    'order_id': order_id,
                    'status': 'open',
                    'exchange_order_id': result.get('id')
                })
            
            return {'order_id': order_id, 'exchange_order_id': result.get('id'), 'status': 'open'}
            
        except Exception as e:
            logger.error(f"Error placing order: {e}")
            return {'order_id': order_id, 'status': 'failed', 'error': str(e)}
    
    async def cancel_order(self, exchange: str, order_id: str) -> Dict[str, Any]:
        if order_id not in self.active_orders:
            return {'success': False, 'error': 'Order not found'}
        
        try:
            exchange_obj = self.get_exchange(exchange)
            await exchange_obj.cancel_order(self.active_orders[order_id]['exchange_order_id'])
            self.active_orders[order_id]['status'] = 'cancelled'
            return {'success': True}
        except Exception as e:
            logger.error(f"Error cancelling order: {e}")
            return {'success': False, 'error': str(e)}
    
    async def modify_order(self, exchange: str, order_id: str, new_price: float = None, 
                          new_quantity: float = None) -> Dict[str, Any]:
        if order_id not in self.active_orders:
            return {'success': False, 'error': 'Order not found'}
        
        try:
            exchange_obj = self.get_exchange(exchange)
            order = self.active_orders[order_id]
            
            if new_price:
                await exchange_obj.edit_order(order['exchange_order_id'], order['symbol'], 
                                              order.get('type', 'limit'), order['side'],
                                              new_quantity or order['quantity'], new_price)
            return {'success': True}
        except Exception as e:
            logger.error(f"Error modifying order: {e}")
            return {'success': False, 'error': str(e)}
    
    async def cancel_all_orders(self, exchange: str, symbol: str = None) -> Dict[str, Any]:
        try:
            exchange_obj = self.get_exchange(exchange)
            orders = await exchange_obj.fetch_open_orders(symbol)
            
            for order in orders:
                await exchange_obj.cancel_order(order['id'])
            
            return {'success': True, 'cancelled': len(orders)}
        except Exception as e:
            logger.error(f"Error cancelling all orders: {e}")
            return {'success': False, 'error': str(e)}
    
    async def close_position(self, exchange: str, symbol: str, side: str, quantity: float) -> Dict[str, Any]:
        opposite_side = 'sell' if side == 'buy' else 'buy'
        return await self.place_order(exchange, symbol, opposite_side, 'market', quantity)
    
    async def run(self):
        await self.init()
        logger.info("Execution Engine started")
        
        while True:
            try:
                await asyncio.sleep(1)
            except Exception as e:
                logger.error(f"Error in execution engine: {e}")
                await asyncio.sleep(5)


async def main():
    engine = ExecutionEngine()
    await engine.run()

if __name__ == "__main__":
    asyncio.run(main())