import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AlphaBot - Automated Crypto Trading',
  description: 'Self-hosted automated cryptocurrency trading platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-background">
          <header className="border-b border-border bg-card">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <h1 className="text-2xl font-bold text-primary">AlphaBot</h1>
              <nav className="flex gap-6">
                <a href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</a>
                <a href="/charts" className="text-muted-foreground hover:text-foreground transition-colors">Charts</a>
                <a href="/bot" className="text-muted-foreground hover:text-foreground transition-colors">Bot</a>
                <a href="/backtest" className="text-muted-foreground hover:text-foreground transition-colors">Backtest</a>
                <a href="/logs" className="text-muted-foreground hover:text-foreground transition-colors">Logs</a>
                <a href="/settings" className="text-muted-foreground hover:text-foreground transition-colors">Settings</a>
              </nav>
            </div>
          </header>
          <main className="container mx-auto px-4 py-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}