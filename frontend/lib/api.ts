const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws'

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`)
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },

  async delete<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },
}

export const ws = {
  socket: null as WebSocket | null,
  handlers: new Map<string, Set<(data: any) => void>>(),

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) return
    
    this.socket = new WebSocket(WS_URL)
    
    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data)
      const handlers = this.handlers.get(message.channel)
      handlers?.forEach(handler => handler(message.data))
    }
  },

  subscribe(channel: string, handler: (data: any) => void) {
    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set())
    }
    this.handlers.get(channel)!.add(handler)
    
    this.socket?.send(JSON.stringify({ channel: 'subscribe', topic: channel }))
  },

  unsubscribe(channel: string, handler: (data: any) => void) {
    this.handlers.get(channel)?.delete(handler)
  },
}

export const endpoints = {
  auth: {
    login: '/api/v1/auth/login',
    register: '/api/v1/auth/register',
    me: '/api/v1/auth/me',
  },
  market: {
    candles: (exchange: string, symbol: string, timeframe: string) => 
      `/api/v1/market/candles?exchange=${exchange}&symbol=${symbol}&timeframe=${timeframe}`,
    ticker: (symbol: string) => `/api/v1/market/ticker/${symbol}`,
    exchanges: '/api/v1/market/exchanges',
    symbols: (exchange: string) => `/api/v1/market/symbols?exchange=${exchange}`,
  },
  strategy: {
    list: '/api/v1/strategy/list',
    create: '/api/v1/strategy/create',
    get: (id: string) => `/api/v1/strategy/${id}`,
    update: (id: string) => `/api/v1/strategy/${id}`,
    delete: (id: string) => `/api/v1/strategy/${id}`,
    activate: (id: string) => `/api/v1/strategy/${id}/activate`,
  },
  bot: {
    start: '/api/v1/bot/start',
    stop: '/api/v1/bot/stop',
    pause: '/api/v1/bot/pause',
    kill: '/api/v1/bot/kill',
    status: '/api/v1/bot/status',
  },
  portfolio: {
    summary: '/api/v1/portfolio/summary',
    positions: '/api/v1/portfolio/positions',
    trades: '/api/v1/portfolio/trades',
    dailyPnl: '/api/v1/portfolio/pnl/daily',
  },
  backtest: {
    run: '/api/v1/backtest/run',
    status: (id: string) => `/api/v1/backtest/${id}/status`,
    results: (id: string) => `/api/v1/backtest/${id}/results`,
    list: '/api/v1/backtest/list',
  },
  settings: {
    apiKeys: '/api/v1/settings/api-keys',
    config: '/api/v1/settings/config',
  },
}