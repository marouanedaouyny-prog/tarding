import logging
import numpy as np
import pandas as pd

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class BacktestEngine:
    def __init__(self, initial_balance: float = 10000, commission: float = 0.001):
        self.initial_balance = initial_balance
        self.commission = commission
        self.equity_curve = [initial_balance]
        self.trades = []
    
    def run(self, df: pd.DataFrame, strategy) -> dict:
        df = strategy.compute_indicators(df.copy())
        
        position = None
        equity = self.initial_balance
        
        for i in range(len(df)):
            signal = strategy.generate_signal(df.iloc[:i+1])
            
            if signal and position is None:
                if signal['direction'] == 'buy':
                    size = equity * 0.1
                    position = {
                        'entry_price': df.iloc[i]['close'],
                        'size': size,
                        'entry_time': df.index[i]
                    }
                    
            elif position and signal and signal['direction'] == 'sell':
                exit_price = df.iloc[i]['close']
                pnl = (exit_price - position['entry_price']) * (position['size'] / position['entry_price'])
                pnl -= pnl * self.commission
                
                self.trades.append({
                    'entry_time': position['entry_time'],
                    'exit_time': df.index[i],
                    'entry_price': position['entry_price'],
                    'exit_price': exit_price,
                    'pnl': pnl
                })
                
                equity += pnl
                position = None
            
            self.equity_curve.append(equity)
        
        return self.calculate_metrics()
    
    def calculate_metrics(self) -> dict:
        equity = np.array(self.equity_curve)
        returns = np.diff(equity) / equity[:-1]
        
        total_return = (equity[-1] - self.initial_balance) / self.initial_balance
        
        sharpe = np.mean(returns) / np.std(returns) * np.sqrt(252) if np.std(returns) > 0 else 0
        
        downside_returns = returns[returns < 0]
        sortino = np.mean(returns) / np.std(downside_returns) * np.sqrt(252) if len(downside_returns) > 0 and np.std(downside_returns) > 0 else 0
        
        equity_curve = equity
        peak = equity_curve[0]
        max_dd = 0
        for value in equity_curve:
            if value > peak:
                peak = value
            dd = (peak - value) / peak
            if dd > max_dd:
                max_dd = dd
        
        winning_trades = [t['pnl'] for t in self.trades if t['pnl'] > 0]
        losing_trades = [t['pnl'] for t in self.trades if t['pnl'] <= 0]
        
        win_rate = len(winning_trades) / len(self.trades) if self.trades else 0
        
        gross_profit = sum(winning_trades)
        gross_loss = abs(sum(losing_trades))
        profit_factor = gross_profit / gross_loss if gross_loss > 0 else 0
        
        return {
            'final_balance': self.equity_curve[-1],
            'total_return': total_return,
            'sharpe_ratio': sharpe,
            'sortino_ratio': sortino,
            'max_drawdown': max_dd,
            'win_rate': win_rate,
            'profit_factor': profit_factor,
            'total_trades': len(self.trades),
            'equity_curve': self.equity_curve,
            'trades': self.trades
        }


async def run_backtest(strategy_class, params: dict, df: pd.DataFrame, 
                      initial_balance: float = 10000, commission: float = 0.001):
    strategy = strategy_class(params)
    engine = BacktestEngine(initial_balance, commission)
    results = engine.run(df, strategy)
    return results