'use client'

import { useState } from 'react'
import { Plus, Trash2, Eye, EyeOff, Globe, DollarSign, Bell } from 'lucide-react'

const mockAPIKeys = [
  { id: '1', exchange: 'Binance', label: 'Main Account', isTestnet: false, createdAt: '2026-01-15' },
  { id: '2', exchange: 'Bybit', label: 'Test Account', isTestnet: true, createdAt: '2026-02-20' },
]

export default function SettingsPage() {
  const [showAddKey, setShowAddKey] = useState(false)
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})
  const [config, setConfig] = useState({
    timezone: 'UTC',
    currency: 'USDT',
    testnet: false,
    notifications: true,
  })
  const [newKey, setNewKey] = useState({
    exchange: 'binance',
    label: '',
    apiKey: '',
    apiSecret: '',
    passphrase: '',
    isTestnet: false,
  })

  const toggleSecret = (id: string) => {
    setShowSecrets(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">API Keys</h2>
            <p className="text-muted-foreground text-sm">Manage exchange API credentials</p>
          </div>
          <button 
            onClick={() => setShowAddKey(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Add API Key
          </button>
        </div>

        <div className="space-y-3">
          {mockAPIKeys.map((key) => (
            <div key={key.id} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-medium">{key.exchange}</p>
                  <p className="text-sm text-muted-foreground">{key.label}</p>
                </div>
                {key.isTestnet && (
                  <span className="px-2 py-1 bg-yellow-900/50 text-yellow-400 text-xs rounded">Testnet</span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">{key.createdAt}</span>
                <button className="text-red-400 hover:text-red-300">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {showAddKey && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-semibold mb-4">Add API Key</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Exchange</label>
                  <select 
                    value={newKey.exchange}
                    onChange={(e) => setNewKey({...newKey, exchange: e.target.value})}
                    className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
                  >
                    <option value="binance">Binance</option>
                    <option value="bybit">Bybit</option>
                    <option value="okx">OKX</option>
                    <option value="kraken">Kraken</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Label</label>
                  <input 
                    type="text"
                    value={newKey.label}
                    onChange={(e) => setNewKey({...newKey, label: e.target.value})}
                    placeholder="My API Key"
                    className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">API Key</label>
                  <input 
                    type="text"
                    value={newKey.apiKey}
                    onChange={(e) => setNewKey({...newKey, apiKey: e.target.value})}
                    placeholder="Enter API key"
                    className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">API Secret</label>
                  <input 
                    type="password"
                    value={newKey.apiSecret}
                    onChange={(e) => setNewKey({...newKey, apiSecret: e.target.value})}
                    placeholder="Enter API secret"
                    className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1 font-mono"
                  />
                </div>
                {newKey.exchange === 'okx' && (
                  <div>
                    <label className="text-sm text-muted-foreground">Passphrase</label>
                    <input 
                      type="password"
                      value={newKey.passphrase}
                      onChange={(e) => setNewKey({...newKey, passphrase: e.target.value})}
                      placeholder="Enter passphrase"
                      className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox"
                    id="testnet"
                    checked={newKey.isTestnet}
                    onChange={(e) => setNewKey({...newKey, isTestnet: e.target.checked})}
                    className="rounded"
                  />
                  <label htmlFor="testnet" className="text-sm">Use testnet</label>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => setShowAddKey(false)}
                    className="flex-1 bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => setShowAddKey(false)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">System Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Globe className="w-4 h-4" /> Timezone
            </label>
            <select 
              value={config.timezone}
              onChange={(e) => setConfig({...config, timezone: e.target.value})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="Europe/London">Europe/London</option>
              <option value="Asia/Tokyo">Asia/Tokyo</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Currency
            </label>
            <select 
              value={config.currency}
              onChange={(e) => setConfig({...config, currency: e.target.value})}
              className="w-full bg-secondary border border-border rounded-lg px-4 py-2 mt-1"
            >
              <option value="USDT">USDT</option>
              <option value="USD">USD</option>
              <option value="BTC">BTC</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Bell className="w-4 h-4" /> Notifications
            </label>
            <div className="mt-2">
              <button 
                onClick={() => setConfig({...config, notifications: !config.notifications})}
                className={`px-4 py-2 rounded-lg ${config.notifications ? 'bg-green-600' : 'bg-secondary'}`}
              >
                {config.notifications ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>
        <button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          Save Configuration
        </button>
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">Exchange Mode</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setConfig({...config, testnet: false})}
            className={`flex-1 p-4 rounded-lg border ${!config.testnet ? 'border-blue-500 bg-blue-500/10' : 'border-border'}`}
          >
            <p className="font-medium">Mainnet</p>
            <p className="text-sm text-muted-foreground">Real trading</p>
          </button>
          <button
            onClick={() => setConfig({...config, testnet: true})}
            className={`flex-1 p-4 rounded-lg border ${config.testnet ? 'border-yellow-500 bg-yellow-500/10' : 'border-border'}`}
          >
            <p className="font-medium">Testnet</p>
            <p className="text-sm text-muted-foreground">Paper trading</p>
          </button>
        </div>
      </div>
    </div>
  )
}