'use client'

import { useState } from 'react'
import { Search, AlertCircle, Info, AlertTriangle, X } from 'lucide-react'

const mockLogs = [
  { id: 1, timestamp: '2026-03-16 14:32:15', level: 'INFO', service: 'strategy-engine', message: 'Generated BUY signal for BTC/USDT with confidence 0.85' },
  { id: 2, timestamp: '2026-03-16 14:32:16', level: 'INFO', service: 'risk-engine', message: 'Signal approved - position size: 0.15 BTC' },
  { id: 3, timestamp: '2026-03-16 14:32:17', level: 'INFO', service: 'execution-engine', message: 'Order placed: BUY 0.15 BTC/USDT at market price' },
  { id: 4, timestamp: '2026-03-16 14:32:18', level: 'INFO', service: 'execution-engine', message: 'Order filled: 0.15 BTC at 43521.50' },
  { id: 5, timestamp: '2026-03-16 14:32:19', level: 'INFO', service: 'portfolio-manager', message: 'Position opened: BTC/USDT LONG 0.15 @ 43521.50' },
  { id: 6, timestamp: '2026-03-16 14:30:45', level: 'WARN', service: 'market-data', message: 'WebSocket reconnect attempt 2 for binance' },
  { id: 7, timestamp: '2026-03-16 14:30:50', level: 'INFO', service: 'market-data', message: 'WebSocket reconnected to binance' },
  { id: 8, timestamp: '2026-03-16 14:28:22', level: 'INFO', service: 'risk-engine', message: 'Daily PnL check: +$145.20 (1.45%)' },
  { id: 9, timestamp: '2026-03-16 14:25:10', level: 'WARN', service: 'risk-engine', message: 'Position size reduced from 0.2 to 0.15 (max position limit)' },
  { id: 10, timestamp: '2026-03-16 14:20:05', level: 'ERROR', service: 'execution-engine', message: 'Failed to place order: Insufficient balance' },
]

const mockTrades = [
  { id: 't1', time: '2026-03-16 14:32:18', symbol: 'BTC/USDT', side: 'buy', quantity: 0.15, price: 43521.50, pnl: 0, status: 'filled' },
  { id: 't2', time: '2026-03-16 12:15:42', symbol: 'ETH/USDT', side: 'sell', quantity: 2.0, price: 2485.30, pnl: 45.50, status: 'filled' },
  { id: 't3', time: '2026-03-16 10:45:21', symbol: 'BTC/USDT', side: 'sell', quantity: 0.1, price: 42850.00, pnl: -25.00, status: 'filled' },
  { id: 't4', time: '2026-03-15 22:30:15', symbol: 'SOL/USDT', side: 'buy', quantity: 50, price: 125.50, pnl: 120.00, status: 'filled' },
  { id: 't5', time: '2026-03-15 18:12:08', symbol: 'ETH/USDT', side: 'buy', quantity: 1.5, price: 2420.00, pnl: -15.00, status: 'filled' },
]

export default function LogsPage() {
  const [activeTab, setActiveTab] = useState<'logs' | 'trades'>('logs')
  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState<string>('all')

  const filteredLogs = mockLogs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.service.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel = levelFilter === 'all' || log.level === levelFilter
    return matchesSearch && matchesLevel
  })

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'INFO': return 'text-blue-400'
      case 'WARN': return 'text-yellow-400'
      case 'ERROR': return 'text-red-400'
      case 'DEBUG': return 'text-gray-400'
      default: return 'text-muted-foreground'
    }
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'INFO': return <Info className="w-4 h-4 text-blue-400" />
      case 'WARN': return <AlertTriangle className="w-4 h-4 text-yellow-400" />
      case 'ERROR': return <AlertCircle className="w-4 h-4 text-red-400" />
      default: return <Info className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg ${activeTab === 'logs' ? 'bg-blue-600 text-white' : 'bg-secondary text-muted-foreground'}`}
          >
            System Logs
          </button>
          <button
            onClick={() => setActiveTab('trades')}
            className={`px-4 py-2 rounded-lg ${activeTab === 'trades' ? 'bg-blue-600 text-white' : 'bg-secondary text-muted-foreground'}`}
          >
            Trade History
          </button>
        </div>

        <div className="flex items-center gap-4">
          {activeTab === 'logs' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-secondary border border-border rounded-lg pl-10 pr-4 py-2"
                />
              </div>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="bg-secondary border border-border rounded-lg px-4 py-2"
              >
                <option value="all">All Levels</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
              </select>
            </>
          )}
        </div>
      </div>

      {activeTab === 'logs' ? (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Timestamp</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Level</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Service</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Message</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="py-2 px-4 text-muted-foreground font-mono text-sm">{log.timestamp}</td>
                    <td className="py-2 px-4">
                      <div className="flex items-center gap-2">
                        {getLevelIcon(log.level)}
                        <span className={getLevelColor(log.level)}>{log.level}</span>
                      </div>
                    </td>
                    <td className="py-2 px-4 text-muted-foreground">{log.service}</td>
                    <td className="py-2 px-4">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Time</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Symbol</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Side</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">Quantity</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">Price</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">P&L</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockTrades.map((trade) => (
                  <tr key={trade.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="py-3 px-4 text-muted-foreground font-mono text-sm">{trade.time}</td>
                    <td className="py-3 px-4 font-medium">{trade.symbol}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${trade.side === 'buy' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                        {trade.side.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">{trade.quantity}</td>
                    <td className="py-3 px-4 text-right">${trade.price.toLocaleString()}</td>
                    <td className={`py-3 px-4 text-right ${trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded text-xs bg-green-900/50 text-green-400">
                        {trade.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}