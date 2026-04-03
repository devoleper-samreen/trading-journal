export type Direction = 'LONG' | 'SHORT'
export type TradeStatus = 'WIN' | 'LOSS'
export type Emotion = 'CONFIDENT' | 'NEUTRAL' | 'FOMO' | 'FEAR' | 'GREEDY' | 'REVENGE'

export interface Trade {
  id: string
  date: string
  symbol: string
  direction: Direction
  entry_price: number
  exit_price?: number | null
  target_price?: number | null
  sl_price?: number | null
  quantity: number
  timeframe?: string | null
  trade_logic?: string | null
  chart_image?: string | null
  emotions?: Emotion | null
  pnl?: number | null
  rr?: number | null
  status: TradeStatus
  created_at: string
  updated_at: string
}

export interface DailyJournal {
  id: string
  date: string
  pre_market?: string | null
  post_market?: string | null
  market_condition?: string | null
  mood?: string | null
  created_at: string
  updated_at: string
}
