**ALPHABOT**

Automated Crypto Trading Platform

Product Requirements Document

  ----------------------------------- ------------------------------------
  **Version**                         1.0.0

  **Status**                          Draft --- For Engineering Review

  **Date**                            March 2026

  **Audience**                        Engineering, Product, Architecture
  ----------------------------------- ------------------------------------

**CONFIDENTIAL**

**Table of Contents**

**1. Project Overview**

AlphaBot is a self-hosted, locally-deployed automated cryptocurrency trading platform. It provides a complete end-to-end algorithmic trading solution: from market data ingestion and signal generation through risk-controlled order execution and real-time monitoring. The entire stack runs on the operator\'s own hardware and is accessible through a localhost web interface, ensuring full data sovereignty and zero reliance on third-party cloud infrastructure.

**1.1 Mission Statement**

+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Core Mission**                                                                                                                                                                                                                                                                                             |
|                                                                                                                                                                                                                                                                                                              |
| Build a production-grade, modular, and mathematically rigorous automated trading system that any engineer can deploy locally, connect to major crypto exchanges, and operate with confidence --- combining institutional-level risk controls, quantitative strategies, and transparent real-time monitoring. |
+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**1.2 Core Objectives**

-   Connect to multiple crypto exchanges via API keys (Binance, Bybit, OKX, Kraken)

-   Continuously collect, clean, and store real-time and historical market data

-   Analyze data using quantitative models, technical indicators, and ML models

-   Generate actionable trading signals and execute orders automatically

-   Enforce strict mathematical risk controls to prevent catastrophic losses

-   Provide a real-time dashboard with portfolio, PnL, and system health metrics

-   Support full backtesting and strategy optimization on historical data

-   Run entirely on localhost using Docker containers with no external cloud dependency

**1.3 Design Principles**

  ------------------------------------------------------------------------------------------------------------------------------
  **Principle**     **Description**                                            **Example**
  ----------------- ---------------------------------------------------------- -------------------------------------------------
  Modularity        Each service is independently deployable and replaceable   Swap strategy engine without touching execution

  Observability     Every action is logged, every metric is exposed            Full audit trail for all trades and decisions

  Safety First      Risk engine is a hard gate before any order                No order can bypass risk validation

  Reproducibility   Backtests mirror live execution logic exactly              Same code path for live and simulation

  Security          API keys never stored in plaintext                         AES-256 encryption at rest
  ------------------------------------------------------------------------------------------------------------------------------

**2. System Architecture**

**2.1 High-Level Architecture**

AlphaBot is composed of six primary layers communicating through well-defined interfaces. The architecture follows a pipeline model where data flows from exchanges through processing layers to order execution, with the risk engine acting as a mandatory checkpoint.

+-----------------------------------------------------------------------------------------+
| **Architecture Layers (Top to Bottom)**                                                 |
|                                                                                         |
| Layer 1 --- Frontend (Next.js / React + TailwindCSS) → WebSocket + REST                 |
|                                                                                         |
| Layer 2 --- API Gateway (FastAPI) → Routes requests, auth middleware                    |
|                                                                                         |
| Layer 3 --- Core Services → Market Data, Strategy Engine, Risk Engine, Execution Engine |
|                                                                                         |
| Layer 4 --- Supporting Services → Portfolio Manager, Backtesting Engine, Optimizer      |
|                                                                                         |
| Layer 5 --- Message Bus (Redis Streams + Pub/Sub) → Inter-service communication         |
|                                                                                         |
| Layer 6 --- Persistence (PostgreSQL + Redis Cache + TimescaleDB extension)              |
+-----------------------------------------------------------------------------------------+

**2.2 Service Topology**

All services are containerized and orchestrated via Docker Compose. Each service has a single responsibility and communicates via Redis Streams for async events and REST/gRPC for synchronous calls.

  ------------------------------------------------------------------------------------------------------------------------
  **Service**         **Technology**                **Responsibility**
  ------------------- ----------------------------- ----------------------------------------------------------------------
  market-data-svc     Python / asyncio              Fetches ticks, candles, order book from exchanges via CCXT WebSocket

  strategy-engine     Python / NumPy / Pandas       Computes indicators, runs strategy logic, emits signals

  risk-engine         Python / SciPy                Validates signals against risk rules before forwarding to executor

  execution-engine    Python / CCXT                 Places, modifies, cancels orders on exchange APIs

  portfolio-manager   Python / FastAPI              Tracks open positions, balances, realized and unrealized PnL

  backtest-engine     Python / Vectorbt / Pandas    Runs strategies on historical OHLCV data

  optimizer           Python / Optuna               Parameter search over strategy hyperparameter space

  api-gateway         Python / FastAPI              Public API surface for frontend, handles auth and routing

  frontend            Next.js / React 18            Localhost web dashboard, connects via WebSocket and REST

  redis               Redis 7.x                     Message bus, cache layer, rate-limit state

  postgres            PostgreSQL 15 + TimescaleDB   Persistent storage for trades, candles, strategies
  ------------------------------------------------------------------------------------------------------------------------

**2.3 Data Flow Pipeline**

Data flows through five sequential stages. Each stage has defined inputs, outputs, and failure modes.

  -------------------------------------------------------------------------------------------------------------------------------------
  **Stage**                   **Processing**                                       **Output**
  --------------------------- ---------------------------------------------------- ----------------------------------------------------
  1 --- Ingest                Exchange WebSocket / REST                            Raw tick, candle, order book, funding rate streams

  2 --- Clean & Store         Data normalization, gap fill, duplicate removal      Validated OHLCV candles written to TimescaleDB

  3 --- Feature Engineering   Indicator computation, normalization, lag features   Feature vectors ready for strategy consumption

  4 --- Signal Generation     Strategy logic, ML model inference                   Signal objects: direction, confidence, metadata

  5 --- Risk Validation       Position size, drawdown, daily loss checks           Approved order parameters or rejection reason

  6 --- Order Execution       CCXT order placement, retry logic                    Exchange order ID, fill confirmation

  7 --- Position Update       Fill events processed by Portfolio Manager           Updated position state, PnL calculations
  -------------------------------------------------------------------------------------------------------------------------------------

**3. Frontend Architecture**

**3.1 Technology Stack**

  -----------------------------------------------------------------------------------------
  **Technology**        **Choice**
  --------------------- -------------------------------------------------------------------
  Framework             Next.js 14 (App Router)

  UI Library            React 18 with TypeScript

  Styling               TailwindCSS 3.x + shadcn/ui component library

  Charts                TradingView Lightweight Charts (candlestick) + Recharts (metrics)

  Real-time             native WebSocket client with reconnect logic

  State Management      Zustand for global state, React Query for server state

  Build Tool            Turbopack (Next.js built-in)

  Testing               Vitest + React Testing Library
  -----------------------------------------------------------------------------------------

**3.2 Page Structure & Components**

**Dashboard Page (/dashboard)**

-   Portfolio Value Card --- total equity, daily change, percentage change

-   PnL Chart --- daily/weekly/monthly realized and unrealized PnL timeline

-   Active Positions Table --- symbol, side, size, entry price, current price, unrealized PnL

-   Risk Metrics Panel --- current drawdown, daily loss used, margin ratio

-   Bot Status Banner --- running/paused/error state with uptime counter

**Trading Charts Page (/charts)**

-   Full-screen TradingView Lightweight Chart with candlestick OHLCV

-   Overlay panel for indicators (RSI, MACD, Bollinger Bands, VWAP, EMA)

-   Signal markers on chart --- entry/exit arrows with timestamp and price

-   Symbol and timeframe selectors

-   Order book depth visualization

**Bot Control Panel (/bot)**

-   Start / Stop / Pause bot with confirmation modals

-   Strategy selector dropdown with parameter display

-   Risk settings form (max position size, daily loss limit, drawdown limit)

-   Exchange selector and connection status indicator

-   Emergency Kill Switch --- immediately cancels all open orders and closes positions

**Backtesting Page (/backtest)**

-   Strategy and date range selector

-   Results table: Sharpe, Sortino, Win Rate, Profit Factor, Max Drawdown

-   Equity curve chart, drawdown chart

-   Trade-by-trade log with entry/exit details

**Logs Page (/logs)**

-   Filterable, searchable log stream with log level (INFO / WARN / ERROR)

-   Trade history table with full execution details

-   Bot activity timeline

**Settings Page (/settings)**

-   API Key management --- add/edit/delete exchange API keys (keys displayed masked)

-   Exchange configuration --- testnet vs mainnet toggle

-   System preferences --- timezone, currency denomination, notification settings

**3.3 WebSocket Architecture**

The frontend maintains a single persistent WebSocket connection to the API gateway. Messages are typed and dispatched to Zustand stores by channel.

+-----------------------------------------------------------------------+
| // WebSocket message channels                                         |
|                                                                       |
| ws://localhost:8000/ws                                                |
|                                                                       |
| Subscriptions:                                                        |
|                                                                       |
| channel: \'ticker\' → { symbol, price, volume, timestamp }            |
|                                                                       |
| channel: \'position\' → { positionId, symbol, side, size, pnl }       |
|                                                                       |
| channel: \'order\' → { orderId, status, fillPrice, fillQty }          |
|                                                                       |
| channel: \'signal\' → { strategy, symbol, direction, confidence }     |
|                                                                       |
| channel: \'risk_alert\' → { type, message, severity }                 |
|                                                                       |
| channel: \'system_health\'→ { cpu, memory, latency, errors }          |
+-----------------------------------------------------------------------+

**4. Backend Architecture**

**4.1 API Gateway (FastAPI)**

The API gateway is the single ingress point for all frontend requests. It handles authentication, request validation, rate limiting, and routing to downstream services.

+-----------------------------------------------------------------------+
| Base URL: http://localhost:8000                                       |
|                                                                       |
| Routes:                                                               |
|                                                                       |
| /api/v1/auth/\* Authentication endpoints                              |
|                                                                       |
| /api/v1/market/\* Market data queries                                 |
|                                                                       |
| /api/v1/strategy/\* Strategy management                               |
|                                                                       |
| /api/v1/bot/\* Bot control (start/stop/status)                        |
|                                                                       |
| /api/v1/backtest/\* Backtesting jobs                                  |
|                                                                       |
| /api/v1/portfolio/\* Portfolio and position data                      |
|                                                                       |
| /api/v1/orders/\* Order history                                       |
|                                                                       |
| /api/v1/settings/\* API keys, exchange config                         |
|                                                                       |
| /ws WebSocket gateway                                                 |
|                                                                       |
| /metrics Prometheus metrics endpoint                                  |
+-----------------------------------------------------------------------+

**4.2 Market Data Service**

Connects to exchanges via CCXT unified API. Maintains persistent WebSocket connections for real-time data and falls back to REST polling when WebSocket is unavailable.

-   Subscribes to ticker, OHLCV, order book, and trades streams per configured symbol

-   Normalizes all exchange-specific formats to internal canonical format

-   Detects and fills gaps in candle data using REST historical endpoint

-   Publishes normalized data to Redis Stream: market-data:candles, market-data:ticks

-   Manages reconnection with exponential backoff (max 5 retries, 30s ceiling)

-   Supports multiple exchanges simultaneously via independent async workers

**4.3 Strategy Engine**

The strategy engine consumes market data events from Redis, computes indicators and model outputs, and emits trading signals.

**Strategy Base Interface**

+-----------------------------------------------------------------------+
| class BaseStrategy(ABC):                                              |
|                                                                       |
| \@abstractmethod                                                      |
|                                                                       |
| def compute_indicators(self, df: pd.DataFrame) -\> pd.DataFrame:      |
|                                                                       |
| \"\"\"Add indicator columns to OHLCV dataframe\"\"\"                  |
|                                                                       |
| \@abstractmethod                                                      |
|                                                                       |
| def generate_signal(self, df: pd.DataFrame) -\> Signal \| None:       |
|                                                                       |
| \"\"\"                                                                |
|                                                                       |
| Returns Signal(direction, confidence, metadata)                       |
|                                                                       |
| or None if no signal                                                  |
|                                                                       |
| \"\"\"                                                                |
|                                                                       |
| \@abstractmethod                                                      |
|                                                                       |
| def get_parameters(self) -\> dict:                                    |
|                                                                       |
| \"\"\"Return optimizable parameter schema\"\"\"                       |
+-----------------------------------------------------------------------+

**Built-in Strategies**

  ------------------------------------------------------------------------------------------
  **Strategy Name**    **Indicators**   **Logic**
  -------------------- ---------------- ----------------------------------------------------
  RSI Mean Reversion   RSI + BB         Buy oversold, sell overbought with BB confirmation

  MACD Trend Follow    MACD + EMA       Cross-based trend following with volume filter

  Bollinger Breakout   BB + ATR         Volatility expansion breakout with ATR sizing

  VWAP Momentum        VWAP + RSI       Intraday momentum against VWAP anchor

  Multi-MA Cross       EMA 9/21/50      Triple moving average alignment signal

  ML Signal            LSTM / XGBoost   ML model inference on feature-engineered input
  ------------------------------------------------------------------------------------------

**4.4 Execution Engine**

The execution engine receives risk-approved signal objects and places orders on the exchange. It handles order type selection, retry logic, fill tracking, and partial fill management.

-   Supports market, limit, stop-limit, and trailing stop order types

-   Implements smart order routing: prefers limit orders with configurable slippage tolerance

-   Tracks order lifecycle from pending → open → partially_filled → filled / cancelled

-   Implements retry with idempotency keys to prevent duplicate order submission

-   Listens to exchange WebSocket order stream for fill events

-   Publishes fill events to portfolio manager via Redis

**5. Risk Management Engine**

The Risk Engine is the most critical safety component in AlphaBot. Every trading signal must pass through the risk engine before becoming an order. The risk engine enforces both hard limits (immediate rejection) and soft limits (warning + reduced size).

+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **CRITICAL DESIGN REQUIREMENT**                                                                                                                                                                                    |
|                                                                                                                                                                                                                    |
| The Risk Engine must be architecturally isolated. No code path in the Execution Engine may place an order without a valid risk approval token. This is a non-negotiable hard constraint enforced at the API level. |
+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**5.1 Hard Limit Rules**

  -----------------------------------------------------------------------------------------
  **Rule**                   **Description**
  -------------------------- --------------------------------------------------------------
  Max Position Size          No single position may exceed X% of total portfolio equity

  Max Daily Loss             If daily realized PnL drops below -Y%, halt all new trades

  Max Drawdown               If equity falls Z% below equity high watermark, halt trading

  Max Concurrent Positions   Limit total open positions to N simultaneously

  Max Notional Per Trade     Absolute dollar cap per individual trade

  Margin Usage Limit         Futures: total margin in use must not exceed M% of equity
  -----------------------------------------------------------------------------------------

**5.2 Position Sizing Algorithms**

**Kelly Criterion**

The Kelly Criterion computes the theoretically optimal fraction of capital to risk on each trade based on historical win rate and average win/loss ratio.

+-----------------------------------------------------------------------+
| Kelly Fraction = W - (1 - W) / R                                      |
|                                                                       |
| Where:                                                                |
|                                                                       |
| W = historical win rate (e.g., 0.55)                                  |
|                                                                       |
| R = average win / average loss ratio                                  |
|                                                                       |
| Fractional Kelly (recommended):                                       |
|                                                                       |
| position_fraction = 0.25 \* kelly_fraction \# 1/4 Kelly for safety    |
|                                                                       |
| Position Size (USD) = portfolio_equity \* position_fraction           |
+-----------------------------------------------------------------------+

**Volatility-Adjusted Sizing (ATR Method)**

+-----------------------------------------------------------------------+
| risk_per_trade = portfolio_equity \* risk_pct \# e.g. 1%              |
|                                                                       |
| atr = compute_atr(df, period=14)                                      |
|                                                                       |
| stop_distance = atr \* atr_multiplier \# e.g. 2.0                     |
|                                                                       |
| position_size = risk_per_trade / stop_distance                        |
|                                                                       |
| \# Result: position size in base currency units                       |
+-----------------------------------------------------------------------+

**Sharpe-Weighted Sizing**

+---------------------------------------------------------------------------------+
| \# Allocate more capital to higher Sharpe strategies                            |
|                                                                                 |
| sharpe_scores = {s: compute_rolling_sharpe(s, lookback=30) for s in strategies} |
|                                                                                 |
| total_sharpe = sum(max(0, v) for v in sharpe_scores.values())                   |
|                                                                                 |
| weights = {s: max(0, v) / total_sharpe for s, v in sharpe_scores.items()}       |
|                                                                                 |
| \# weight applied to base position size                                         |
+---------------------------------------------------------------------------------+

**5.3 Stop Loss & Exit Controls**

-   Fixed Stop Loss: price-based absolute stop, set at entry

-   Trailing Stop: trails price by ATR multiples, ratchets upward for longs

-   Time-based Exit: force-close positions held longer than max_hold_duration

-   Profit Target (Take Profit): close position at R-multiple of risk (e.g., 2R, 3R)

-   Partial Take Profit: close 50% at 1R, let remainder run with trailing stop

**5.4 Monte Carlo Risk Simulation**

The risk engine runs Monte Carlo simulations on the strategy\'s trade history to estimate tail risk before live deployment.

+-----------------------------------------------------------------------------------------------+
| def monte_carlo_simulation(trade_returns, n_simulations=10000, n_trades=252):                 |
|                                                                                               |
| results = \[\]                                                                                |
|                                                                                               |
| for \_ in range(n_simulations):                                                               |
|                                                                                               |
| sample = np.random.choice(trade_returns, size=n_trades, replace=True)                         |
|                                                                                               |
| equity_curve = np.cumprod(1 + sample)                                                         |
|                                                                                               |
| max_dd = compute_max_drawdown(equity_curve)                                                   |
|                                                                                               |
| results.append({\'final_equity\': equity_curve\[-1\], \'max_dd\': max_dd})                    |
|                                                                                               |
| return {                                                                                      |
|                                                                                               |
| \'p5_drawdown\': np.percentile(\[r\[\'max_dd\'\] for r in results\], 5),                      |
|                                                                                               |
| \'p95_final_equity\': np.percentile(\[r\[\'final_equity\'\] for r in results\], 95),          |
|                                                                                               |
| \'ruin_probability\': sum(1 for r in results if r\[\'final_equity\'\] \< 0.5) / n_simulations |
|                                                                                               |
| }                                                                                             |
+-----------------------------------------------------------------------------------------------+

**6. Database Design**

**6.1 Technology Choices**

  -----------------------------------------------------------------------
  **Component**         **Technology**
  --------------------- -------------------------------------------------
  Primary Database      PostgreSQL 15 with TimescaleDB extension

  Time-Series           TimescaleDB hypertables for candles and ticks

  Cache / Message Bus   Redis 7.x (Streams, Pub/Sub, key-value)

  ORM                   SQLAlchemy 2.x (async) with Alembic migrations
  -----------------------------------------------------------------------

**6.2 Database Schema**

**Table: users**

+-----------------------------------------------------------------------+
| CREATE TABLE users (                                                  |
|                                                                       |
| id UUID PRIMARY KEY DEFAULT gen_random_uuid(),                        |
|                                                                       |
| username VARCHAR(64) UNIQUE NOT NULL,                                 |
|                                                                       |
| password_hash VARCHAR(256) NOT NULL,                                  |
|                                                                       |
| role VARCHAR(32) DEFAULT \'trader\',                                  |
|                                                                       |
| created_at TIMESTAMPTZ DEFAULT NOW(),                                 |
|                                                                       |
| updated_at TIMESTAMPTZ DEFAULT NOW()                                  |
|                                                                       |
| );                                                                    |
+-----------------------------------------------------------------------+

**Table: api_keys**

+-----------------------------------------------------------------------------+
| CREATE TABLE api_keys (                                                     |
|                                                                             |
| id UUID PRIMARY KEY DEFAULT gen_random_uuid(),                              |
|                                                                             |
| user_id UUID REFERENCES users(id) ON DELETE CASCADE,                        |
|                                                                             |
| exchange VARCHAR(32) NOT NULL, \-- \'binance\',\'bybit\',\'okx\',\'kraken\' |
|                                                                             |
| label VARCHAR(128),                                                         |
|                                                                             |
| api_key_enc BYTEA NOT NULL, \-- AES-256-GCM encrypted                       |
|                                                                             |
| api_secret_enc BYTEA NOT NULL,                                              |
|                                                                             |
| passphrase_enc BYTEA, \-- OKX etc.                                          |
|                                                                             |
| is_testnet BOOLEAN DEFAULT FALSE,                                           |
|                                                                             |
| permissions JSONB, \-- {\'spot\':true,\'futures\':false}                    |
|                                                                             |
| created_at TIMESTAMPTZ DEFAULT NOW()                                        |
|                                                                             |
| );                                                                          |
+-----------------------------------------------------------------------------+

**Table: strategies**

+-----------------------------------------------------------------------+
| CREATE TABLE strategies (                                             |
|                                                                       |
| id UUID PRIMARY KEY DEFAULT gen_random_uuid(),                        |
|                                                                       |
| user_id UUID REFERENCES users(id),                                    |
|                                                                       |
| name VARCHAR(128) NOT NULL,                                           |
|                                                                       |
| class_name VARCHAR(128) NOT NULL, \-- Python class to instantiate     |
|                                                                       |
| parameters JSONB NOT NULL, \-- strategy hyperparameters               |
|                                                                       |
| is_active BOOLEAN DEFAULT FALSE,                                      |
|                                                                       |
| exchange VARCHAR(32) NOT NULL,                                        |
|                                                                       |
| symbol VARCHAR(32) NOT NULL, \-- e.g. \'BTC/USDT\'                    |
|                                                                       |
| timeframe VARCHAR(8) NOT NULL, \-- \'1m\',\'5m\',\'1h\',\'1d\'        |
|                                                                       |
| created_at TIMESTAMPTZ DEFAULT NOW(),                                 |
|                                                                       |
| updated_at TIMESTAMPTZ DEFAULT NOW()                                  |
|                                                                       |
| );                                                                    |
+-----------------------------------------------------------------------+

**Table: candles (TimescaleDB hypertable)**

+-----------------------------------------------------------------------+
| CREATE TABLE candles (                                                |
|                                                                       |
| time TIMESTAMPTZ NOT NULL,                                            |
|                                                                       |
| exchange VARCHAR(32) NOT NULL,                                        |
|                                                                       |
| symbol VARCHAR(32) NOT NULL,                                          |
|                                                                       |
| timeframe VARCHAR(8) NOT NULL,                                        |
|                                                                       |
| open NUMERIC(20,8) NOT NULL,                                          |
|                                                                       |
| high NUMERIC(20,8) NOT NULL,                                          |
|                                                                       |
| low NUMERIC(20,8) NOT NULL,                                           |
|                                                                       |
| close NUMERIC(20,8) NOT NULL,                                         |
|                                                                       |
| volume NUMERIC(20,8) NOT NULL,                                        |
|                                                                       |
| PRIMARY KEY (time, exchange, symbol, timeframe)                       |
|                                                                       |
| );                                                                    |
|                                                                       |
| SELECT create_hypertable(\'candles\', \'time\');                      |
+-----------------------------------------------------------------------+

**Table: orders**

+--------------------------------------------------------------------------------+
| CREATE TABLE orders (                                                          |
|                                                                                |
| id UUID PRIMARY KEY DEFAULT gen_random_uuid(),                                 |
|                                                                                |
| exchange_order_id VARCHAR(128),                                                |
|                                                                                |
| strategy_id UUID REFERENCES strategies(id),                                    |
|                                                                                |
| exchange VARCHAR(32) NOT NULL,                                                 |
|                                                                                |
| symbol VARCHAR(32) NOT NULL,                                                   |
|                                                                                |
| side VARCHAR(8) NOT NULL, \-- \'buy\',\'sell\'                                 |
|                                                                                |
| order_type VARCHAR(16) NOT NULL, \-- \'market\',\'limit\',\'stop_limit\'       |
|                                                                                |
| status VARCHAR(16) NOT NULL, \-- \'pending\',\'open\',\'filled\',\'cancelled\' |
|                                                                                |
| quantity NUMERIC(20,8) NOT NULL,                                               |
|                                                                                |
| price NUMERIC(20,8), \-- NULL for market orders                                |
|                                                                                |
| avg_fill_price NUMERIC(20,8),                                                  |
|                                                                                |
| filled_quantity NUMERIC(20,8) DEFAULT 0,                                       |
|                                                                                |
| fee NUMERIC(20,8),                                                             |
|                                                                                |
| fee_currency VARCHAR(16),                                                      |
|                                                                                |
| signal_id UUID,                                                                |
|                                                                                |
| created_at TIMESTAMPTZ DEFAULT NOW(),                                          |
|                                                                                |
| updated_at TIMESTAMPTZ DEFAULT NOW()                                           |
|                                                                                |
| );                                                                             |
+--------------------------------------------------------------------------------+

**Table: positions**

+-----------------------------------------------------------------------+
| CREATE TABLE positions (                                              |
|                                                                       |
| id UUID PRIMARY KEY DEFAULT gen_random_uuid(),                        |
|                                                                       |
| strategy_id UUID REFERENCES strategies(id),                           |
|                                                                       |
| exchange VARCHAR(32) NOT NULL,                                        |
|                                                                       |
| symbol VARCHAR(32) NOT NULL,                                          |
|                                                                       |
| side VARCHAR(8) NOT NULL,                                             |
|                                                                       |
| size NUMERIC(20,8) NOT NULL,                                          |
|                                                                       |
| entry_price NUMERIC(20,8) NOT NULL,                                   |
|                                                                       |
| current_price NUMERIC(20,8),                                          |
|                                                                       |
| unrealized_pnl NUMERIC(20,8),                                         |
|                                                                       |
| realized_pnl NUMERIC(20,8) DEFAULT 0,                                 |
|                                                                       |
| stop_loss NUMERIC(20,8),                                              |
|                                                                       |
| take_profit NUMERIC(20,8),                                            |
|                                                                       |
| trailing_stop_pct NUMERIC(6,4),                                       |
|                                                                       |
| opened_at TIMESTAMPTZ DEFAULT NOW(),                                  |
|                                                                       |
| closed_at TIMESTAMPTZ,                                                |
|                                                                       |
| status VARCHAR(16) DEFAULT \'open\'                                   |
|                                                                       |
| );                                                                    |
+-----------------------------------------------------------------------+

**Additional Tables**

  ------------------------------------------------------------------------------
  **Table**          **Purpose**
  ------------------ -----------------------------------------------------------
  trades             Completed trade records with full P&L accounting and fees

  backtests          Backtest run metadata, parameters, and aggregated results

  backtest_trades    Individual trade records from backtest runs

  signals            Raw signal log: strategy output before risk validation

  risk_events        Log of risk rule triggers, rejections, and alerts

  logs               Structured application logs for audit and debugging
  ------------------------------------------------------------------------------

**6.3 Redis Key Structure**

+-----------------------------------------------------------------------+
| Streams (Redis Streams):                                              |
|                                                                       |
| market-data:candles:{exchange}:{symbol}:{timeframe}                   |
|                                                                       |
| market-data:ticks:{exchange}:{symbol}                                 |
|                                                                       |
| signals:{strategy_id}                                                 |
|                                                                       |
| orders:updates                                                        |
|                                                                       |
| positions:updates                                                     |
|                                                                       |
| Cache (Key-Value):                                                    |
|                                                                       |
| cache:candles:{exchange}:{symbol}:{timeframe}:latest TTL: 5s          |
|                                                                       |
| cache:portfolio:equity TTL: 1s                                        |
|                                                                       |
| cache:risk:daily_pnl TTL: 1s                                          |
|                                                                       |
| cache:risk:drawdown TTL: 1s                                           |
|                                                                       |
| Rate Limits:                                                          |
|                                                                       |
| ratelimit:exchange:{exchange}:orders (sliding window counter)         |
+-----------------------------------------------------------------------+

**7. Backtesting & Optimization**

**7.1 Backtesting Engine**

The backtesting engine reuses the exact same strategy and risk engine code used in live trading. This ensures that backtest results are directly comparable to live performance and eliminates strategy drift between simulation and production.

-   Supports vectorized backtesting using Vectorbt for speed (millions of candles per second)

-   Supports event-driven backtesting that mirrors live execution for precise simulation

-   Incorporates realistic transaction costs: maker/taker fees, slippage model, funding rates

-   Handles split adjusted data and corporate actions for multi-year tests

-   Produces equity curve, trade log, and full performance report

**7.2 Performance Metrics**

  -------------------------------------------------------------------------------------------------------
  **Metric**               **Formula / Description**
  ------------------------ ------------------------------------------------------------------------------
  Sharpe Ratio             Risk-adjusted return: (mean_return - risk_free_rate) / std_return × √252

  Sortino Ratio            Downside risk-adjusted: (mean_return - risk_free_rate) / downside_std × √252

  Calmar Ratio             Annualized return / Max Drawdown --- measures recovery efficiency

  Win Rate                 Percentage of trades closed with positive P&L

  Profit Factor            Gross profit / Gross loss --- should be \> 1.5 for viable strategies

  Expectancy               Average dollar return per trade: (Win% × Avg Win) - (Loss% × Avg Loss)

  Max Drawdown             Largest peak-to-trough equity decline, expressed as percentage

  Average Trade Duration   Mean holding period, identifies overtrading

  Recovery Factor          Net profit / Max Drawdown --- higher = better capital efficiency
  -------------------------------------------------------------------------------------------------------

**7.3 Strategy Optimization (Optuna)**

AlphaBot uses Optuna for automated hyperparameter optimization using Tree-structured Parzen Estimator (TPE) sampling, which is significantly more efficient than grid search.

+------------------------------------------------------------------------------+
| import optuna                                                                |
|                                                                              |
| def objective(trial):                                                        |
|                                                                              |
| params = {                                                                   |
|                                                                              |
| \'rsi_period\': trial.suggest_int(\'rsi_period\', 7, 21),                    |
|                                                                              |
| \'rsi_oversold\': trial.suggest_int(\'rsi_oversold\', 20, 35),               |
|                                                                              |
| \'rsi_overbought\': trial.suggest_int(\'rsi_overbought\', 65, 80),           |
|                                                                              |
| \'bb_period\': trial.suggest_int(\'bb_period\', 10, 30),                     |
|                                                                              |
| \'bb_std\': trial.suggest_float(\'bb_std\', 1.5, 3.0),                       |
|                                                                              |
| \'atr_multiplier\': trial.suggest_float(\'atr_multiplier\', 1.0, 3.0),       |
|                                                                              |
| }                                                                            |
|                                                                              |
| result = run_backtest(strategy_class, params, df_train)                      |
|                                                                              |
| \# Objective: maximize Sharpe, penalize excessive drawdown                   |
|                                                                              |
| return result\[\'sharpe\'\] - max(0, result\[\'max_drawdown\'\] - 0.20) \* 2 |
|                                                                              |
| study = optuna.create_study(direction=\'maximize\')                          |
|                                                                              |
| study.optimize(objective, n_trials=500, n_jobs=4)                            |
+------------------------------------------------------------------------------+

+------------------------------------------------------------------------------------------------------------+
| **Overfitting Prevention**                                                                                 |
|                                                                                                            |
| Walk-Forward Validation: Split data into rolling train/test windows. Only count out-of-sample results.     |
|                                                                                                            |
| Minimum Sample Size: Require at least 100 trades in-sample before trusting optimization results.           |
|                                                                                                            |
| Out-of-Sample Hold-Out: Reserve final 20% of data as a sacred test set, never touched during optimization. |
|                                                                                                            |
| Parameter Stability: Prefer parameter ranges that show consistent performance over narrow sweet spots.     |
+------------------------------------------------------------------------------------------------------------+

**8. Machine Learning Integration**

**8.1 ML Strategy Framework**

ML models are treated as first-class strategy citizens. They implement the same BaseStrategy interface, ensuring seamless integration with the risk engine and execution pipeline.

**8.2 LSTM Price Direction Predictor**

+-----------------------------------------------------------------------+
| Architecture:                                                         |
|                                                                       |
| Input: 60-step lookback window × N features                           |
|                                                                       |
| Layer 1: LSTM(128 units, return_sequences=True, dropout=0.2)          |
|                                                                       |
| Layer 2: LSTM(64 units, dropout=0.2)                                  |
|                                                                       |
| Layer 3: Dense(32, activation=\'relu\')                               |
|                                                                       |
| Output: Dense(3, activation=\'softmax\') \# \[up, down, neutral\]     |
|                                                                       |
| Features (20+):                                                       |
|                                                                       |
| OHLCV returns, RSI, MACD histogram, BB %B,                            |
|                                                                       |
| ATR normalized, volume ratio, hour-of-day encoding,                   |
|                                                                       |
| rolling volatility, correlation with BTC                              |
|                                                                       |
| Training:                                                             |
|                                                                       |
| Optimizer: Adam (lr=0.001, weight_decay=1e-4)                         |
|                                                                       |
| Loss: Categorical crossentropy                                        |
|                                                                       |
| Validation: TimeSeriesSplit (walk-forward)                            |
|                                                                       |
| Retrain: Weekly on rolling 6-month window                             |
+-----------------------------------------------------------------------+

**8.3 XGBoost Signal Classifier**

+-----------------------------------------------------------------------+
| Labeling scheme:                                                      |
|                                                                       |
| Look-ahead: 4 bars                                                    |
|                                                                       |
| Buy label if: future_return \> 0.5 \* ATR                             |
|                                                                       |
| Sell label if: future_return \< -0.5 \* ATR                           |
|                                                                       |
| Neutral otherwise                                                     |
|                                                                       |
| Parameters:                                                           |
|                                                                       |
| n_estimators: 500, max_depth: 6, learning_rate: 0.05                  |
|                                                                       |
| subsample: 0.8, colsample_bytree: 0.8                                 |
|                                                                       |
| min_child_weight: 10 \# prevents small-sample splits                  |
+-----------------------------------------------------------------------+

**8.4 Reinforcement Learning Agent (Experimental)**

-   Environment: Custom Gym environment wrapping historical OHLCV data

-   Observation space: normalized 60-bar window of OHLCV + indicators

-   Action space: Discrete(3) --- buy, sell, hold

-   Reward: Risk-adjusted return (Sharpe-like) per episode

-   Algorithm: Proximal Policy Optimization (PPO) via Stable-Baselines3

-   Training: Offline on historical data, evaluated on unseen test periods

**9. Security Architecture**

**9.1 API Key Protection**

Exchange API keys are the most sensitive data in the system. AlphaBot uses envelope encryption to ensure keys are never stored in plaintext anywhere in the system.

+--------------------------------------------------------------------------------+
| Encryption scheme: AES-256-GCM                                                 |
|                                                                                |
| Storage flow:                                                                  |
|                                                                                |
| 1\. User provides API key via frontend (HTTPS / localhost only)                |
|                                                                                |
| 2\. Backend derives encryption key from master secret using PBKDF2-HMAC-SHA256 |
|                                                                                |
| 3\. API key encrypted with AES-256-GCM (unique nonce per key)                  |
|                                                                                |
| 4\. Ciphertext + nonce + auth tag stored in api_keys.api_key_enc (BYTEA)       |
|                                                                                |
| 5\. Plaintext never written to disk, logs, or database                         |
|                                                                                |
| Decryption (runtime only):                                                     |
|                                                                                |
| 1\. Master secret loaded from environment variable or secrets file (not DB)    |
|                                                                                |
| 2\. Key decrypted in memory only when needed for API call                      |
|                                                                                |
| 3\. Decrypted key not cached --- re-derived per request                        |
+--------------------------------------------------------------------------------+

**9.2 Authentication & Authorization**

  ----------------------------------------------------------------------------------------
  **Control**           **Implementation**
  --------------------- ------------------------------------------------------------------
  Authentication        JWT (RS256) with 15-minute access tokens + 7-day refresh tokens

  Session Management    Refresh tokens stored in HttpOnly cookies, rotated on use

  Rate Limiting         100 req/min per IP on API, 10 req/min on auth endpoints

  CORS                  Only localhost origins allowed; no public CORS policy

  Role-Based Access     Admin (full access), Trader (trading + view), Viewer (read-only)
  ----------------------------------------------------------------------------------------

**9.3 Network Security**

-   All services bind to 127.0.0.1 only --- no external interfaces

-   Docker internal network isolates service-to-service communication

-   PostgreSQL and Redis are not exposed outside Docker network

-   HTTPS not required on localhost; if exposed via reverse proxy, TLS is mandatory

-   API keys for exchanges should have IP whitelist set to the host machine\'s IP

-   Read-only API keys for market data; trade-enabled keys only for execution service

**10. Deployment & Infrastructure**

**10.1 Docker Compose Architecture**

+--------------------------------------------------------------------------+
| \# docker-compose.yml structure                                          |
|                                                                          |
| services:                                                                |
|                                                                          |
| postgres:                                                                |
|                                                                          |
| image: timescale/timescaledb:latest-pg15                                 |
|                                                                          |
| volumes: \[postgres_data:/var/lib/postgresql/data\]                      |
|                                                                          |
| environment: \[POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD\]           |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| redis:                                                                   |
|                                                                          |
| image: redis:7-alpine                                                    |
|                                                                          |
| command: redis-server \--maxmemory 512mb \--maxmemory-policy allkeys-lru |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| api-gateway:                                                             |
|                                                                          |
| build: ./services/api-gateway                                            |
|                                                                          |
| ports: \[\'127.0.0.1:8000:8000\'\] \# localhost only                     |
|                                                                          |
| depends_on: \[postgres, redis\]                                          |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| market-data-svc:                                                         |
|                                                                          |
| build: ./services/market-data                                            |
|                                                                          |
| depends_on: \[redis, postgres\]                                          |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| strategy-engine:                                                         |
|                                                                          |
| build: ./services/strategy-engine                                        |
|                                                                          |
| depends_on: \[redis\]                                                    |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| risk-engine:                                                             |
|                                                                          |
| build: ./services/risk-engine                                            |
|                                                                          |
| depends_on: \[redis, postgres\]                                          |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| execution-engine:                                                        |
|                                                                          |
| build: ./services/execution-engine                                       |
|                                                                          |
| depends_on: \[risk-engine, redis\]                                       |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| frontend:                                                                |
|                                                                          |
| build: ./frontend                                                        |
|                                                                          |
| ports: \[\'127.0.0.1:3000:3000\'\] \# localhost only                     |
|                                                                          |
| depends_on: \[api-gateway\]                                              |
|                                                                          |
| networks: \[alphabot-internal\]                                          |
|                                                                          |
| networks:                                                                |
|                                                                          |
| alphabot-internal:                                                       |
|                                                                          |
| driver: bridge                                                           |
|                                                                          |
| internal: true \# no external internet access for internal services      |
+--------------------------------------------------------------------------+

**10.2 Environment Configuration**

+-----------------------------------------------------------------------+
| \# .env (never commit to version control)                             |
|                                                                       |
| POSTGRES_USER=alphabot                                                |
|                                                                       |
| POSTGRES_PASSWORD=\<strong-random-password\>                          |
|                                                                       |
| POSTGRES_DB=alphabot                                                  |
|                                                                       |
| REDIS_URL=redis://redis:6379                                          |
|                                                                       |
| MASTER_ENCRYPTION_KEY=\<32-byte-hex-key\> \# for API key encryption   |
|                                                                       |
| JWT_PRIVATE_KEY=\<RSA-2048-private-key-path\>                         |
|                                                                       |
| JWT_PUBLIC_KEY=\<RSA-2048-public-key-path\>                           |
|                                                                       |
| LOG_LEVEL=INFO                                                        |
|                                                                       |
| ENVIRONMENT=production                                                |
+-----------------------------------------------------------------------+

**10.3 Quick Start**

1.  Clone repository: git clone https://github.com/yourorg/alphabot

2.  Copy environment template: cp .env.example .env

3.  Generate encryption keys: make generate-keys

4.  Start all services: docker compose up -d

5.  Run database migrations: docker compose exec api-gateway alembic upgrade head

6.  Open browser to: http://localhost:3000

7.  Create admin user: docker compose exec api-gateway python scripts/create_admin.py

8.  Add exchange API keys via Settings page

**10.4 Minimum Hardware Requirements**

  --------------------------------------------------------------------------------------
  **Resource**       **Requirement**
  ------------------ -------------------------------------------------------------------
  CPU                4 cores (8 recommended for ML model inference)

  RAM                8 GB (16 GB recommended when running LSTM models)

  Storage            50 GB SSD (for 2+ years of tick data per symbol)

  OS                 Linux (Ubuntu 22.04 LTS recommended), macOS, or Windows with WSL2

  Docker             Docker Engine 24+ and Docker Compose v2

  Network            Stable low-latency internet connection to exchange servers
  --------------------------------------------------------------------------------------

**11. Monitoring & Observability**

**11.1 Metrics (Prometheus + Grafana)**

-   System metrics: CPU, memory, disk I/O, network latency per service

-   Trading metrics: orders/minute, fill rate, order rejection rate, slippage

-   Risk metrics: current drawdown, daily P&L, margin utilization percentage

-   Data pipeline: candle ingestion lag, WebSocket reconnect count, data gaps detected

-   Strategy metrics: signal frequency, signal-to-order conversion rate

**11.2 Structured Logging**

+-----------------------------------------------------------------------+
| Log format: JSON (structured)                                         |
|                                                                       |
| {                                                                     |
|                                                                       |
| \'timestamp\': \'2026-03-15T14:23:01.234Z\',                          |
|                                                                       |
| \'level\': \'INFO\',                                                  |
|                                                                       |
| \'service\': \'execution-engine\',                                    |
|                                                                       |
| \'event\': \'order_placed\',                                          |
|                                                                       |
| \'order_id\': \'uuid\',                                               |
|                                                                       |
| \'exchange\': \'binance\',                                            |
|                                                                       |
| \'symbol\': \'BTC/USDT\',                                             |
|                                                                       |
| \'side\': \'buy\',                                                    |
|                                                                       |
| \'quantity\': 0.001,                                                  |
|                                                                       |
| \'price\': 65432.10,                                                  |
|                                                                       |
| \'latency_ms\': 47                                                    |
|                                                                       |
| }                                                                     |
+-----------------------------------------------------------------------+

**11.3 Alerting Rules**

  --------------------------------------------------------------------------------------------------
  **Trigger**                            **Action**
  -------------------------------------- -----------------------------------------------------------
  Daily loss \> 80% of limit             WARNING --- trading continues but alert sent to dashboard

  Daily loss = 100% of limit             CRITICAL --- all trading halted automatically

  Drawdown \> 15%                        WARNING --- position sizes reduced by 50%

  Drawdown \> max_drawdown config        CRITICAL --- trading halted, all positions closed

  Exchange WebSocket disconnect \> 30s   WARNING --- fallback to REST polling

  Order fill timeout \> 60s              WARNING --- order reviewed for cancellation

  Service crash / container restart      CRITICAL --- admin notification
  --------------------------------------------------------------------------------------------------

**12. API Reference**

**12.1 Bot Control**

  --------------------------------------------------------------------------------------------
  **Method**   **Endpoint**           **Description**
  ------------ ---------------------- --------------------------------------------------------
  POST         /api/v1/bot/start      Start the trading bot with specified strategy

  POST         /api/v1/bot/stop       Stop the bot gracefully (completes open orders)

  POST         /api/v1/bot/pause      Pause signal processing (keeps positions open)

  POST         /api/v1/bot/kill       Emergency stop: cancel all orders, close all positions

  GET          /api/v1/bot/status     Get current bot state, uptime, active strategy
  --------------------------------------------------------------------------------------------

**12.2 Portfolio & Positions**

  -------------------------------------------------------------------------------------------------
  **Method**   **Endpoint**                  **Description**
  ------------ ----------------------------- ------------------------------------------------------
  GET          /api/v1/portfolio/summary     Equity, total PnL, margin usage, open position count

  GET          /api/v1/portfolio/positions   List all open positions with real-time PnL

  GET          /api/v1/portfolio/trades      Paginated trade history with filters

  GET          /api/v1/portfolio/pnl/daily   Daily PnL series for chart rendering
  -------------------------------------------------------------------------------------------------

**12.3 Strategy Management**

  ---------------------------------------------------------------------------------------------
  **Method**   **Endpoint**                     **Description**
  ------------ -------------------------------- -----------------------------------------------
  GET          /api/v1/strategy/list            List all available strategies with parameters

  POST         /api/v1/strategy/create          Create a new strategy configuration

  PUT          /api/v1/strategy/{id}            Update strategy parameters

  DELETE       /api/v1/strategy/{id}            Delete a strategy

  POST         /api/v1/strategy/{id}/activate   Set strategy as active for bot
  ---------------------------------------------------------------------------------------------

**12.4 Backtesting**

  -------------------------------------------------------------------------------------------
  **Method**   **Endpoint**                        **Description**
  ------------ ----------------------------------- ------------------------------------------
  POST         /api/v1/backtest/run                Start a new backtest job (async)

  GET          /api/v1/backtest/{job_id}/status    Poll backtest job status

  GET          /api/v1/backtest/{job_id}/results   Get full backtest results and metrics

  GET          /api/v1/backtest/list               List all past backtest runs
  -------------------------------------------------------------------------------------------

**13. Future Extensions**

**13.1 Roadmap**

  --------------------------------------------------------------------------------------------------------
  **Version**   **Feature**                **Description**
  ------------- -------------------------- ---------------------------------------------------------------
  v1.1          Multi-exchange arbitrage   Detect and exploit price differences across exchanges

  v1.2          Advanced ML models         Transformer-based price prediction, regime detection

  v2.0          AI trading agents          Autonomous LLM-guided strategy creation and evaluation

  v2.1          Social / copy trading      Follow and replicate other users\' strategies (local network)

  v2.2          Mobile dashboard           React Native app for monitoring on the go

  v3.0          Options strategies         Delta-neutral and volatility trading support
  --------------------------------------------------------------------------------------------------------

**13.2 Open Source References**

The following open-source projects were analyzed during the design of AlphaBot. Engineers should study these repositories for additional implementation patterns.

  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Project**      **Reference Use**
  ---------------- ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Freqtrade        github.com/freqtrade/freqtrade --- Full Python trading bot with backtesting, optimization, and exchange integrations via CCXT. Primary reference for strategy interface design.

  Jesse            github.com/jesse-ai/jesse --- Algorithmic trading framework with strong backtesting tools. Reference for event-driven simulation architecture.

  Octobot          github.com/Drakkar-Software/OctoBot --- Multi-exchange bot with modular evaluator system. Reference for plugin architecture.

  Superalgos       github.com/Superalgos/Superalgos --- Visual strategy editor with data mining. Reference for UI-driven strategy configuration.

  WolfBot          github.com/Ekliptor/WolfBot --- TypeScript-based bot. Reference for Node.js execution architecture.
  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

**14. Glossary**

  ------------------------------------------------------------------------------------------------------------
  **Term**           **Definition**
  ------------------ -----------------------------------------------------------------------------------------
  CCXT               CryptoCurrency eXchange Trading Library --- unified Python/JS API for 100+ exchanges

  ATR                Average True Range --- volatility indicator used for position sizing and stop placement

  VWAP               Volume-Weighted Average Price --- intraday price benchmark

  Drawdown           Peak-to-trough decline in portfolio equity, expressed as a percentage

  Kelly Criterion    Mathematical formula for optimal bet sizing based on edge and odds

  Sharpe Ratio       Annualized risk-adjusted return metric: (return - risk_free) / volatility

  Sortino Ratio      Like Sharpe but only penalizes downside volatility

  TimescaleDB        PostgreSQL extension for efficient time-series data storage and querying

  Optuna             Python hyperparameter optimization framework using Bayesian search

  LSTM               Long Short-Term Memory --- recurrent neural network architecture for sequence data

  PPO                Proximal Policy Optimization --- stable reinforcement learning algorithm

  R-Multiple         Trade profit expressed as a multiple of initial risk (1R = risked amount)

  Slippage           Difference between expected execution price and actual fill price

  Maker/Taker        Exchange fee tiers: makers add liquidity (limit), takers remove (market)
  ------------------------------------------------------------------------------------------------------------
