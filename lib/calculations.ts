import { Trade } from './types'

export function calculatePnl(
  direction: string,
  entryPrice: number,
  exitPrice: number,
  quantity: number
): number {
  const raw = direction === 'LONG'
    ? (exitPrice - entryPrice) * quantity
    : (entryPrice - exitPrice) * quantity
  return parseFloat(raw.toFixed(2))
}

export function calculateRR(
  entryPrice: number,
  targetPrice: number,
  slPrice: number
): number | null {
  const reward = Math.abs(targetPrice - entryPrice)
  const risk   = Math.abs(entryPrice - slPrice)
  if (!risk || risk === 0) return null
  return parseFloat((reward / risk).toFixed(2))
}

export function calculateStats(trades: Trade[]) {
  const all = trades.filter((t) => t.pnl !== null)
  const winners = all.filter((t) => t.status === 'WIN')
  const losers = all.filter((t) => t.status === 'LOSS')

  const totalPnl = all.reduce((sum, t) => sum + (t.pnl ?? 0), 0)
  const winRate = all.length > 0 ? (winners.length / all.length) * 100 : 0
  const grossProfit = winners.reduce((sum, t) => sum + (t.pnl ?? 0), 0)
  const grossLoss = Math.abs(losers.reduce((sum, t) => sum + (t.pnl ?? 0), 0))
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 999 : 0
  const avgWin = winners.length > 0 ? grossProfit / winners.length : 0
  const avgLoss = losers.length > 0 ? grossLoss / losers.length : 0

  const bestTrade = all.length > 0 ? Math.max(...all.map((t) => t.pnl ?? 0)) : 0
  const worstTrade = all.length > 0 ? Math.min(...all.map((t) => t.pnl ?? 0)) : 0

  const rrTrades = all.filter((t) => t.rr !== null && t.rr !== undefined)
  const avgRR = rrTrades.length > 0
    ? parseFloat((rrTrades.reduce((sum, t) => sum + (t.rr ?? 0), 0) / rrTrades.length).toFixed(2))
    : 0

  // max consecutive win/loss streaks
  let maxWinStreak = 0, maxLossStreak = 0, curWin = 0, curLoss = 0
  const sorted = [...all].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  for (const t of sorted) {
    if (t.status === 'WIN') { curWin++; curLoss = 0; maxWinStreak = Math.max(maxWinStreak, curWin) }
    else { curLoss++; curWin = 0; maxLossStreak = Math.max(maxLossStreak, curLoss) }
  }

  return {
    totalPnl, winRate, totalTrades: all.length,
    profitFactor, avgWin, avgLoss,
    winners: winners.length, losers: losers.length,
    bestTrade, worstTrade, avgRR,
    maxWinStreak, maxLossStreak,
  }
}

export function calculateDailyPnl(trades: Trade[]) {
  const map: Record<string, number> = {}
  trades.filter((t) => t.pnl !== null).forEach((t) => {
    map[t.date] = parseFloat(((map[t.date] ?? 0) + (t.pnl ?? 0)).toFixed(2))
  })
  return Object.entries(map)
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .map(([date, pnl]) => ({ date, pnl }))
}

export function calculateEmotionStats(trades: Trade[]) {
  const map: Record<string, { total: number; count: number; wins: number }> = {}
  trades.filter((t) => t.pnl !== null && t.emotions).forEach((t) => {
    const em = t.emotions!
    if (!map[em]) map[em] = { total: 0, count: 0, wins: 0 }
    map[em].total += t.pnl ?? 0
    map[em].count++
    if (t.status === 'WIN') map[em].wins++
  })
  return Object.entries(map).map(([emotion, d]) => ({
    emotion,
    avgPnl: parseFloat((d.total / d.count).toFixed(2)),
    winRate: parseFloat(((d.wins / d.count) * 100).toFixed(1)),
    count: d.count,
  }))
}

export function calculateEquityCurve(trades: Trade[]) {
  const settled = trades
    .filter((t) => t.pnl !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  let cumulative = 0
  return settled.map((t, i) => {
    cumulative += t.pnl ?? 0
    return {
      index: i + 1,
      date: t.date,
      symbol: t.symbol,
      pnl: t.pnl ?? 0,
      cumulative: parseFloat(cumulative.toFixed(2)),
    }
  })
}
