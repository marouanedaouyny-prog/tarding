import uuid
from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class Exchange(str, Enum):
    BINANCE = "binance"
    BYBIT = "bybit"
    OKX = "okx"
    KRAKEN = "kraken"


class OrderSide(str, Enum):
    BUY = "buy"
    SELL = "sell"


class OrderType(str, Enum):
    MARKET = "market"
    LIMIT = "limit"
    STOP_LIMIT = "stop_limit"


class OrderStatus(str, Enum):
    PENDING = "pending"
    OPEN = "open"
    PARTIALLY_FILLED = "partially_filled"
    FILLED = "filled"
    CANCELLED = "cancelled"


class PositionStatus(str, Enum):
    OPEN = "open"
    CLOSED = "closed"


class Timeframe(str, Enum):
    M1 = "1m"
    M5 = "5m"
    M15 = "15m"
    H1 = "1h"
    H4 = "4h"
    D1 = "1d"


class BotStatus(str, Enum):
    STOPPED = "stopped"
    RUNNING = "running"
    PAUSED = "paused"
    ERROR = "error"


class UserRole(str, Enum):
    ADMIN = "admin"
    TRADER = "trader"
    VIEWER = "viewer"


class SignalDirection(str, Enum):
    BUY = "buy"
    SELL = "sell"
    NEUTRAL = "neutral"


class UserBase(BaseModel):
    username: str = Field(..., max_length=64)
    role: UserRole = UserRole.TRADER


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserResponse(UserBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class APIKeyBase(BaseModel):
    exchange: Exchange
    label: Optional[str] = None
    is_testnet: bool = False
    permissions: dict = {"spot": True, "futures": False}


class APIKeyCreate(APIKeyBase):
    api_key: str
    api_secret: str
    passphrase: Optional[str] = None


class APIKeyResponse(APIKeyBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True


class StrategyBase(BaseModel):
    name: str = Field(..., max_length=128)
    class_name: str = Field(..., max_length=128)
    parameters: dict = {}
    exchange: Exchange
    symbol: str = Field(..., max_length=32)
    timeframe: Timeframe


class StrategyCreate(StrategyBase):
    pass


class StrategyUpdate(BaseModel):
    name: Optional[str] = None
    parameters: Optional[dict] = None
    is_active: Optional[bool] = None


class StrategyResponse(StrategyBase):
    id: uuid.UUID
    user_id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SignalResponse(BaseModel):
    id: uuid.UUID
    strategy_id: uuid.UUID
    direction: SignalDirection
    confidence: float = Field(..., ge=0, le=1)
    metadata: dict = {}
    created_at: datetime

    class Config:
        from_attributes = True


class OrderBase(BaseModel):
    exchange: Exchange
    symbol: str
    side: OrderSide
    order_type: OrderType
    quantity: float
    price: Optional[float] = None


class OrderCreate(OrderBase):
    strategy_id: Optional[uuid.UUID] = None
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None


class OrderResponse(OrderBase):
    id: uuid.UUID
    exchange_order_id: Optional[str] = None
    strategy_id: Optional[uuid.UUID] = None
    status: OrderStatus
    avg_fill_price: Optional[float] = None
    filled_quantity: float = 0
    fee: Optional[float] = None
    fee_currency: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PositionBase(BaseModel):
    exchange: Exchange
    symbol: str
    side: OrderSide
    size: float
    entry_price: float


class PositionResponse(PositionBase):
    id: uuid.UUID
    strategy_id: Optional[uuid.UUID] = None
    current_price: Optional[float] = None
    unrealized_pnl: Optional[float] = None
    realized_pnl: float = 0
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None
    trailing_stop_pct: Optional[float] = None
    opened_at: datetime
    closed_at: Optional[datetime] = None
    status: PositionStatus

    class Config:
        from_attributes = True


class PortfolioSummary(BaseModel):
    total_equity: float
    daily_pnl: float
    daily_pnl_pct: float
    unrealized_pnl: float
    realized_pnl: float
    margin_used: float
    margin_available: float
    open_positions_count: int


class BotStatusResponse(BaseModel):
    status: BotStatus
    active_strategy_id: Optional[uuid.UUID] = None
    uptime_seconds: int = 0
    signals_processed: int = 0
    orders_placed: int = 0


class BacktestCreate(BaseModel):
    strategy_id: uuid.UUID
    start_date: datetime
    end_date: datetime
    initial_balance: float = 10000
    commission: float = 0.001


class BacktestResponse(BaseModel):
    id: uuid.UUID
    strategy_id: uuid.UUID
    start_date: datetime
    end_date: datetime
    initial_balance: float
    final_balance: float
    total_return: float
    sharpe_ratio: float
    sortino_ratio: float
    max_drawdown: float
    win_rate: float
    profit_factor: float
    total_trades: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class RiskAlert(BaseModel):
    type: str
    message: str
    severity: str
    timestamp: datetime