'use client'

import { useEffect, useRef, useState } from 'react'
import { createChart, IChartApi, ISeriesApi, CandlestickData } from 'lightweight-charts'

const mockCandles: CandlestickData[] = Array.from({ length: 100 }, (_, i) => {
  const basePrice = 42000 + Math.random() * 2000 - 1000
  const volatility = Math.random() * 200
  return {
    time: (Date.now() / 1000 - (100 - i) * 3600) as any,
    open: basePrice,
    high: basePrice + volatility,
    low: basePrice - volatility,
    close: basePrice + Math.random() * volatility * 2 - volatility,
  }
})

export default function ChartsPage() {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const [symbol, setSymbol] = useState('BTC/USDT')
  const [timeframe, setTimeframe] = useState('1h')
  const [indicators, setIndicators] = useState<string[]>(['RSI', 'MACD'])

  useEffect(() => {
    if (!chartContainerRef.current) return

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#0f172a' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 600,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    })

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderUpColor: '#22c55e',
      borderDownColor: '#ef4444',
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    })

    candleSeries.setData(mockCandles)
    chartRef.current = chart

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <select 
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="bg-card border border-border rounded-lg px-4 py-2 text-foreground"
          >
            <option value="BTC/USDT">BTC/USDT</option>
            <option value="ETH/USDT">ETH/USDT</option>
            <option value="SOL/USDT">SOL/USDT</option>
            <option value="BNB/USDT">BNB/USDT</option>
          </select>
          <select 
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="bg-card border border-border rounded-lg px-4 py-2 text-foreground"
          >
            <option value="1m">1m</option>
            <option value="5m">5m</option>
            <option value="15m">15m</option>
            <option value="1h">1h</option>
            <option value="4h">4h</option>
            <option value="1d">1d</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          {['RSI', 'MACD', 'BB', 'VWAP', 'EMA'].map((ind) => (
            <button
              key={ind}
              onClick={() => setIndicators(prev => 
                prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
              )}
              className={`px-3 py-1 rounded text-sm ${
                indicators.includes(ind) 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div ref={chartContainerRef} className="w-full bg-card rounded-lg border border-border" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <h3 className="font-semibold mb-2">Order Book</h3>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="text-muted-foreground">Price</div>
            <div className="text-muted-foreground text-right">Size</div>
            <div className="text-muted-foreground text-right">Total</div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="contents">
                <span className="text-red-400">{(43000 + i * 10).toLocaleString()}</span>
                <span className="text-right">{(Math.random() * 2).toFixed(4)}</span>
                <span className="text-right text-muted-foreground">{(Math.random() * 10).toFixed(2)}</span>
              </div>
            ))}
            <div className="col-span-3 border-t border-border my-2" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="contents">
                <span className="text-green-400">{(42950 - i * 10).toLocaleString()}</span>
                <span className="text-right">{(Math.random() * 2).toFixed(4)}</span>
                <span className="text-right text-muted-foreground">{(Math.random() * 10).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <h3 className="font-semibold mb-2">Recent Trades</h3>
          <div className="space-y-2 text-sm">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <span className={Math.random() > 0.5 ? 'text-green-400' : 'text-red-400'}>
                  ${(42900 + Math.random() * 200).toLocaleString()}
                </span>
                <span className="text-muted-foreground">{(Math.random() * 1).toFixed(4)}</span>
                <span className="text-muted-foreground">{i}s ago</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}