'use client'

import { useState } from 'react'
import { Play, Pause, Square, AlertTriangle } from 'lucide-react'

const strategies = [
  { id: '1', name: 'RSI Mean Reversion', className: 'RSIMeanReversion', parameters: { rsi_period: 14, rsi_oversold: 30, rsi_overbought: 70 } },
  { id: '2', name: 'MACD Trend Follow', className: 'MACDTrendFollow', parameters: { fast: 12, slow: 26, signal: 9 } },
  { id: '3', name: 'Bollinger Breakout', className: 'BollingerBreakout', parameters: { bb_period: 20, bb_std: 2.0, atr_multiplier: 2.0 } },
]

const exchanges = [
  { id: 'binance', name: 'Binance', status: 'connected' },
  { id: 'bybit', name: 'Bybit', status: 'disconnected' },
  { id: 'okx', name: 'OKX', status: 'disconnected' },
]

export default function BotPage() {
  const [botStatus, setBotStatus] = useState<'stopped' | 'running' | 'paused'>('running')
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0])
  const [riskSettings, setRiskSettings] = useState({
    maxPositionSize: 20,
    dailyLossLimit: 5,
    drawdownLimit: 15,
    maxConcurrentPositions: 5,
  })
  const [showKillConfirm, setShowKillConfirm] = useState(false)

  const handleStart = () => setBotStatus('running')
  const handlePause = () => setBotStatus('paused')
  const handleStop = () => setBotStatus('stopped')
  const handleKill = () => {
    setBotStatus('stopped')
    setShowKillConfirm(false)
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">Bot Control</h2>
            <p className="text-muted-foreground">Manage your trading bot</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full text-sm ${
              botStatus === 'running' ? 'bg-green-900/50 text-green-400' :
              botStatus === 'paused' ? 'bg-yellow-900/50 text-yellow-400' :
              'bg-red-900/50 text-red-400'
            }`}>
              {botStatus === 'running' ? 'Running' : botStatus === 'paused' ? 'Paused' : 'Stopped'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {botStatus === 'stopped' ? (
            <button 
              onClick={handleStart}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              <Play className="w-4 h-4" /> Start
            </button>
          ) : botStatus === 'running' ? (
            <>
              <button 
                onClick={handlePause}
                className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
              <button 
                onClick={handleStop}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                <Square className="w-4 h-4" /> Stop
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={handleStart}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                <Play className="w-4 h-4" /> Resume
              </button>
              <button 
                onClick={handleStop}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                <Square className="w-4 h-4" /> Stop
              </button>
            </>
          )}

          <button 
            onClick={() => setShowKillConfirm(true)}
            className="flex items-center gap-2 bg-red-900 hover:bg-red-800 text-red-400 border border-red-800 px-4 py-2 rounded-lg ml-auto"
          >
            <AlertTriangle className="w-4 h-4" /> Emergency Kill
          </button>
        </div>

        {showKillConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card border border-red-800 rounded-lg p-6 max-w-md">
              <h3 className="text-xl font-semibold text-red-400 mb-4">Emergency Kill Switch</h3>
              <p className="text-muted-foreground mb-4">
                This will immediately cancel all open orders and close all positions. This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowKillConfirm(false)}
                  className="bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleKill}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                >
                  Confirm Kill
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Strategy Selection</h3>
          <select 
            value={selectedStrategy.id}
            onChange={(e) => setSelectedStrategy(strategies.find(s => s.id === e.target.value) || strategies[0])}
            className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mb-4"
          >
            {strategies.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">Parameters</h4>
            {Object.entries(selectedStrategy.parameters).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm">{key.replace('_', ' ')}</span>
                <span className="text-sm font-mono bg-secondary px-2 py-1 rounded">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Exchange Connection</h3>
          <div className="space-y-3">
            {exchanges.map(ex => (
              <div key={ex.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <span className="font-medium">{ex.name}</span>
                <span className={`text-sm ${ex.status === 'connected' ? 'text-green-400' : 'text-muted-foreground'}`}>
                  {ex.status === 'connected' ? 'Connected' : 'Not connected'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Risk Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Max Position Size (%)</label>
            <input 
              type="number" 
              value={riskSettings.maxPositionSize}
              onChange={(e) => setRiskSettings({...riskSettings, maxPositionSize: Number(e.target.value)})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Daily Loss Limit (%)</label>
            <input 
              type="number" 
              value={riskSettings.dailyLossLimit}
              onChange={(e) => setRiskSettings({...riskSettings, dailyLossLimit: Number(e.target.value)})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Drawdown Limit (%)</label>
            <input 
              type="number" 
              value={riskSettings.drawdownLimit}
              onChange={(e) => setRiskSettings({...riskSettings, drawdownLimit: Number(e.target.value)})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Max Concurrent Positions</label>
            <input 
              type="number" 
              value={riskSettings.maxConcurrentPositions}
              onChange={(e) => setRiskSettings({...riskSettings, maxConcurrentPositions: Number(e.target.value)})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            />
          </div>
        </div>
        <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          Save Settings
        </button>
      </div>
    </div>
  )
}