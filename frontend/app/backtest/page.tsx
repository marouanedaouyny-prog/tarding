'use client'

import { useState } from 'react'
import { Play, FileText, TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const strategies = [
  { id: '1', name: 'RSI Mean Reversion' },
  { id: '2', name: 'MACD Trend Follow' },
  { id: '3', name: 'Bollinger Breakout' },
]

const mockResults = {
  sharpeRatio: 1.85,
  sortinoRatio: 2.34,
  maxDrawdown: 8.5,
  winRate: 62.5,
  profitFactor: 2.1,
  totalTrades: 156,
  finalBalance: 14500,
  totalReturn: 45,
}

const equityCurve = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  value: 10000 + (i * 150) + Math.random() * 200 - 100,
}))

export default function BacktestPage() {
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0].id)
  const [dateRange, setDateRange] = useState({ start: '2025-01-01', end: '2025-12-31' })
  const [initialBalance, setInitialBalance] = useState(10000)
  const [isRunning, setIsRunning] = useState(false)
  const [showResults, setShowResults] = useState(true)

  const handleRunBacktest = () => {
    setIsRunning(true)
    setShowResults(false)
    setTimeout(() => {
      setIsRunning(false)
      setShowResults(true)
    }, 2000)
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">Backtest Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Strategy</label>
            <select 
              value={selectedStrategy}
              onChange={(e) => setSelectedStrategy(e.target.value)}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            >
              {strategies.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Start Date</label>
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">End Date</label>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Initial Balance</label>
            <input 
              type="number" 
              value={initialBalance}
              onChange={(e) => setInitialBalance(Number(e.target.value))}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
        </div>
        <button 
          onClick={handleRunBacktest}
          disabled={isRunning}
          className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg"
        >
          <Play className="w-4 h-4" /> {isRunning ? 'Running...' : 'Run Backtest'}
        </button>
      </div>

      {showResults && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Sharpe Ratio</p>
              <p className="text-2xl font-bold">{mockResults.sharpeRatio}</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Sortino Ratio</p>
              <p className="text-2xl font-bold">{mockResults.sortinoRatio}</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Max Drawdown</p>
              <p className="text-2xl font-bold text-red-400">{mockResults.maxDrawdown}%</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Win Rate</p>
              <p className="text-2xl font-bold">{mockResults.winRate}%</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Profit Factor</p>
              <p className="text-2xl font-bold">{mockResults.profitFactor}</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-muted-foreground text-sm">Total Trades</p>
              <p className="text-2xl font-bold">{mockResults.totalTrades}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card rounded-lg p-6 border border-border">
              <h3 className="text-lg font-semibold mb-4">Equity Curve</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={equityCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="day" stroke="#666" fontSize={12} />
                    <YAxis stroke="#666" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #333' }} />
                    <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border">
              <h3 className="text-lg font-semibold mb-4">Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Initial Balance</span>
                  <span>${initialBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Final Balance</span>
                  <span className="text-green-400">${mockResults.finalBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Return</span>
                  <span className="text-green-400">+{mockResults.totalReturn}%</span>
                </div>
                <div className="border-t border-border pt-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Winning Trades</span>
                    <span className="text-green-400">98</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Losing Trades</span>
                    <span className="text-red-400">58</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Trade Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground">#</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Entry Time</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Exit Time</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Symbol</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Side</th>
                    <th className="text-right py-2 px-3 text-muted-foreground">Entry</th>
                    <th className="text-right py-2 px-3 text-muted-foreground">Exit</th>
                    <th className="text-right py-2 px-3 text-muted-foreground">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {[...Array(10)].map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      <td className="py-2 px-3">{i + 1}</td>
                      <td className="py-2 px-3 text-muted-foreground">2025-01-{String(i + 1).padStart(2, '0')} 10:30</td>
                      <td className="py-2 px-3 text-muted-foreground">2025-01-{String(i + 1).padStart(2, '0')} 14:45</td>
                      <td className="py-2 px-3">BTC/USDT</td>
                      <td className="py-2 px-3">
                        <span className={Math.random() > 0.5 ? 'text-green-400' : 'text-red-400'}>
                          {Math.random() > 0.5 ? 'LONG' : 'SHORT'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right">${(42000 + Math.random() * 1000).toLocaleString()}</td>
                      <td className="py-2 px-3 text-right">${(43000 + Math.random() * 1000).toLocaleString()}</td>
                      <td className={`py-2 px-3 text-right ${Math.random() > 0.5 ? 'text-green-400' : 'text-red-400'}`}>
                        ${(Math.random() * 200 - 50).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}