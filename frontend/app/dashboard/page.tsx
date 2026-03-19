'use client'

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const mockData = Array.from({ length: 24 }, (_, i) => ({
  time: `${i.toString().padStart(2, '0')}:00`,
  value: 10000 + Math.random() * 800 - 400
}))

const mockPositions = [
  { id: '1', symbol: 'BTC/USDT', side: 'long', size: 0.1, entryPrice: 42000, currentPrice: 43500, pnl: 150, unrealizedPnl: 150 },
  { id: '2', symbol: 'ETH/USDT', side: 'short', size: 1.0, entryPrice: 2500, currentPrice: 2450, pnl: 50, unrealizedPnl: 50 },
]

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState({
    totalEquity: 10800,
    dailyPnl: 320,
    dailyPnlPct: 3.05,
    unrealizedPnl: 200,
    realizedPnl: 120,
    marginUsed: 1000,
    marginAvailable: 9800,
    openPositions: 2,
  })

  const [botStatus, setBotStatus] = useState({
    status: 'running',
    activeStrategy: 'RSI Mean Reversion',
    uptime: 3600,
    signalsProcessed: 156,
    ordersPlaced: 12,
  })

  const [riskMetrics, setRiskMetrics] = useState({
    currentDrawdown: 2.5,
    dailyLossUsed: 30,
    marginRatio: 10,
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-6 border border-border">
          <p className="text-muted-foreground text-sm">Total Equity</p>
          <p className="text-3xl font-bold">${portfolio.totalEquity.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1">+$800 from initial</p>
        </div>
        <div className="bg-card rounded-lg p-6 border border-border">
          <p className="text-muted-foreground text-sm">Daily P&L</p>
          <p className={`text-3xl font-bold ${portfolio.dailyPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {portfolio.dailyPnl >= 0 ? '+' : ''}${portfolio.dailyPnl} ({portfolio.dailyPnlPct}%)
          </p>
        </div>
        <div className="bg-card rounded-lg p-6 border border-border">
          <p className="text-muted-foreground text-sm">Unrealized P&L</p>
          <p className={`text-3xl font-bold ${portfolio.unrealizedPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {portfolio.unrealizedPnl >= 0 ? '+' : ''}${portfolio.unrealizedPnl}
          </p>
        </div>
        <div className="bg-card rounded-lg p-6 border border-border">
          <p className="text-muted-foreground text-sm">Open Positions</p>
          <p className="text-3xl font-bold">{portfolio.openPositions}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-lg p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4">Portfolio Value (24h)</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" fontSize={12} />
                <YAxis stroke="#666" fontSize={12} domain={['dataMin - 200', 'dataMax + 200']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #333', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4">Risk Metrics</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground text-sm">Current Drawdown</span>
                <span className="text-sm">{riskMetrics.currentDrawdown}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${riskMetrics.currentDrawdown}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground text-sm">Daily Loss Used</span>
                <span className="text-sm">{riskMetrics.dailyLossUsed}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${riskMetrics.dailyLossUsed}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground text-sm">Margin Usage</span>
                <span className="text-sm">{riskMetrics.marginRatio}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${riskMetrics.marginRatio}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">Active Positions</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">Symbol</th>
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">Side</th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Size</th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Entry Price</th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Current Price</th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Unrealized P&L</th>
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockPositions.map((pos) => (
                <tr key={pos.id} className="border-b border-border hover:bg-secondary/50">
                  <td className="py-3 px-4 font-medium">{pos.symbol}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${pos.side === 'long' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                      {pos.side.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">{pos.size}</td>
                  <td className="py-3 px-4 text-right">${pos.entryPrice.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right">${pos.currentPrice.toLocaleString()}</td>
                  <td className={`py-3 px-4 text-right ${pos.unrealizedPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {pos.unrealizedPnl >= 0 ? '+' : ''}${pos.unrealizedPnl}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button className="text-blue-400 hover:text-blue-300 text-sm">Close</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Bot Status</h2>
            <p className="text-muted-foreground">Strategy: {botStatus.activeStrategy}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Uptime: {Math.floor(botStatus.uptime / 3600)}h {Math.floor((botStatus.uptime % 3600) / 60)}m | 
              Signals: {botStatus.signalsProcessed} | Orders: {botStatus.ordersPlaced}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-green-500 font-medium">Running</span>
          </div>
        </div>
      </div>
    </div>
  )
}