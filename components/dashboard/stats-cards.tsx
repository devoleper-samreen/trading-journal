'use client'

import { Trade } from '@/lib/types'
import { calculateStats } from '@/lib/calculations'
import { TrendingUp, TrendingDown, BarChart2, Target, Zap, Award } from 'lucide-react'

interface Props { trades: Trade[] }

function Card({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3.5">
      <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-2">{label}</p>
      <p className={`text-lg font-semibold ${color}`}>{value}</p>
      <p className="text-gray-400 text-[11px] mt-0.5">{sub}</p>
    </div>
  )
}

export function StatsCards({ trades }: Props) {
  const s = calculateStats(trades)

  return (
    <div className="space-y-3">
      {/* Row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card
          label="Total P&L"
          value={`${s.totalPnl >= 0 ? '+' : ''}${s.totalPnl.toFixed(2)}`}
          sub={`${s.winners}W / ${s.losers}L`}
          color={s.totalPnl >= 0 ? 'text-green-600' : 'text-red-500'}
        />
        <Card
          label="Win Rate"
          value={`${s.winRate.toFixed(1)}%`}
          sub={`${s.totalTrades} trades total`}
          color={s.winRate >= 60 ? 'text-green-600' : s.winRate >= 45 ? 'text-amber-500' : 'text-red-500'}
        />
        <Card
          label="Profit Factor"
          value={s.profitFactor === 999 ? '∞' : s.profitFactor.toFixed(2)}
          sub={`Avg W: ${s.avgWin.toFixed(2)} / L: ${s.avgLoss.toFixed(2)}`}
          color={s.profitFactor >= 2 ? 'text-green-600' : s.profitFactor >= 1 ? 'text-amber-500' : 'text-red-500'}
        />
        <Card
          label="Avg R:R"
          value={s.avgRR > 0 ? `1:${s.avgRR}` : '—'}
          sub={`${s.totalTrades} trades`}
          color={s.avgRR >= 1.5 ? 'text-green-600' : s.avgRR >= 1 ? 'text-amber-500' : 'text-gray-700'}
        />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card
          label="Best Trade"
          value={s.bestTrade > 0 ? `+${s.bestTrade.toFixed(2)}` : s.bestTrade.toFixed(2)}
          sub="Single trade high"
          color="text-green-600"
        />
        <Card
          label="Worst Trade"
          value={s.worstTrade.toFixed(2)}
          sub="Single trade low"
          color="text-red-500"
        />
        <Card
          label="Max Win Streak"
          value={`${s.maxWinStreak}`}
          sub="Consecutive wins"
          color={s.maxWinStreak >= 3 ? 'text-green-600' : 'text-gray-700'}
        />
        <Card
          label="Max Loss Streak"
          value={`${s.maxLossStreak}`}
          sub="Consecutive losses"
          color={s.maxLossStreak >= 3 ? 'text-red-500' : 'text-gray-700'}
        />
      </div>
    </div>
  )
}
