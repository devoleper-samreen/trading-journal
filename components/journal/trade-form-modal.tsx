'use client'

import { useEffect, useRef, useState } from 'react'
import { X, TrendingUp, TrendingDown, Upload } from 'lucide-react'
import { calculatePnl, calculateRR } from '@/lib/calculations'
import { useSettings } from '@/lib/settings-context'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/lib/types'

interface Props {
  trade?: Trade | null
  onClose: () => void
  onSaved: () => void
}

const TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w']
const EMOTIONS = ['CONFIDENT', 'NEUTRAL', 'FOMO', 'FEAR', 'GREEDY', 'REVENGE']

const empty = {
  date: new Date().toISOString().split('T')[0],
  symbol: '',
  direction: 'LONG' as 'LONG' | 'SHORT',
  entry_price: '',
  exit_price: '',
  target_price: '',
  sl_price: '',
  quantity: '',
  timeframe: '',
  trade_logic: '',
  emotions: '',
}

export function TradeFormModal({ trade, onClose, onSaved }: Props) {
  const { settings } = useSettings()
  const [form, setForm] = useState({ ...empty })
  const [chartFile, setChartFile] = useState<File | null>(null)
  const [chartPreview, setChartPreview] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (trade) {
      setForm({
        date: trade.date,
        symbol: trade.symbol,
        direction: trade.direction,
        entry_price: String(trade.entry_price),
        exit_price: String(trade.exit_price ?? ''),
        target_price: String(trade.target_price ?? ''),
        sl_price: String(trade.sl_price ?? ''),
        quantity: String(trade.quantity),
        timeframe: trade.timeframe ?? '',
        trade_logic: trade.trade_logic ?? '',
        emotions: trade.emotions ?? '',
      })
      if (trade.chart_image) setChartPreview(trade.chart_image)
    }
  }, [trade])

  const set = (k: keyof typeof empty, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const ep  = parseFloat(form.entry_price)
  const xp  = parseFloat(form.exit_price)
  const tp  = parseFloat(form.target_price)
  const slp = parseFloat(form.sl_price)
  const qty = parseFloat(form.quantity)

  const livePnl = form.exit_price && form.entry_price && form.quantity
    ? calculatePnl(form.direction, ep, xp, qty) : null

  const liveRR = form.target_price && form.sl_price && form.entry_price
    ? calculateRR(ep, tp, slp) : null

  const liveStatus = livePnl !== null ? (livePnl >= 0 ? 'WIN' : 'LOSS') : null

  async function uploadChart(): Promise<string | null> {
    if (!chartFile) return trade?.chart_image ?? null
    const ext = chartFile.name.split('.').pop()
    const path = `charts/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('screenshots').upload(path, chartFile)
    if (error) { setError('Chart upload failed: ' + error.message); return null }
    const { data } = supabase.storage.from('screenshots').getPublicUrl(path)
    return data.publicUrl
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.symbol || !form.entry_price || !form.quantity) {
      setError('Symbol, Entry Price and Quantity are required.')
      return
    }
    setLoading(true)

    const chartUrl = chartFile ? await uploadChart() : (trade?.chart_image ?? null)
    if (chartFile && chartUrl === null) { setLoading(false); return }
    const pnl = livePnl
    const status = pnl !== null ? (pnl >= 0 ? 'WIN' : 'LOSS') : 'WIN'

    const payload = {
      date: form.date,
      symbol: form.symbol.toUpperCase().trim(),
      direction: form.direction,
      entry_price: ep,
      exit_price: form.exit_price ? xp : null,
      target_price: form.target_price ? tp : null,
      sl_price: form.sl_price ? slp : null,
      quantity: qty,
      timeframe: form.timeframe || null,
      trade_logic: form.trade_logic || null,
      chart_image: chartUrl,
      emotions: form.emotions || null,
      pnl,
      rr: liveRR,
      status,
      updated_at: new Date().toISOString(),
    }

    const { error: err } = trade
      ? await supabase.from('trades').update(payload).eq('id', trade.id)
      : await supabase.from('trades').insert(payload)

    setLoading(false)
    if (err) { setError(err.message); return }
    onSaved()
    onClose()
  }

  const inp = "w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-300 focus:outline-none focus:bg-white focus:border-gray-300 transition-all"

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col" style={{ maxHeight: '92vh' }}>

        {/* Header */}
        <div className="px-6 pt-5 pb-4 shrink-0">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-gray-900 font-semibold text-base">
                {trade ? 'Edit Trade' : 'New Trade'}
              </h2>
              <p className="text-gray-400 text-xs mt-0.5">All fields except symbol, entry & qty are optional</p>
            </div>
            <button onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors -mt-1">
              <X size={15} />
            </button>
          </div>

          {/* Trade Type — top prominent */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 h-10">
            {(['LONG', 'SHORT'] as const).map((d) => (
              <button key={d} type="button" onClick={() => set('direction', d)}
                className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${
                  form.direction === d
                    ? d === 'LONG'
                      ? 'bg-green-500 text-white'
                      : 'bg-red-500 text-white'
                    : 'bg-white text-gray-400 hover:text-gray-600'
                }`}>
                {d === 'LONG' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable body — no scrollbar */}
        <div className="overflow-y-auto no-scrollbar flex-1 px-6">
          <form id="trade-form" onSubmit={handleSubmit} className="space-y-3 pb-4">

            {/* Symbol + Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Symbol</label>
                <input
                  list="symbols-list"
                  className={`${inp} uppercase font-medium`}
                  placeholder="EURUSD..."
                  value={form.symbol}
                  onChange={(e) => set('symbol', e.target.value)}
                  required
                />
                <datalist id="symbols-list">
                  {settings.symbols.map((s) => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Date</label>
                <input type="date" className={inp} value={form.date}
                  onChange={(e) => set('date', e.target.value)} required />
              </div>
            </div>

            {/* Entry + Exit */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Entry Price</label>
                <input type="number" step="any" className={inp} placeholder="0.00000"
                  value={form.entry_price} onChange={(e) => set('entry_price', e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Exit Price</label>
                <input type="number" step="any" className={inp} placeholder="0.00000"
                  value={form.exit_price} onChange={(e) => set('exit_price', e.target.value)} />
              </div>
            </div>

            {/* Target + SL */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Target Price</label>
                <input type="number" step="any" className={inp} placeholder="0.00000"
                  value={form.target_price} onChange={(e) => set('target_price', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">SL Price</label>
                <input type="number" step="any" className={inp} placeholder="0.00000"
                  value={form.sl_price} onChange={(e) => set('sl_price', e.target.value)} />
              </div>
            </div>

            {/* Qty + TF */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Quantity / Lots</label>
                <input type="number" step="any" className={inp} placeholder="1.00"
                  value={form.quantity} onChange={(e) => set('quantity', e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Timeframe</label>
                <select className={inp} value={form.timeframe}
                  onChange={(e) => set('timeframe', e.target.value)}>
                  <option value="">Select</option>
                  {TIMEFRAMES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {/* Auto-calculated preview */}
            {(livePnl !== null || liveRR !== null) && (
              <div className="grid grid-cols-2 gap-2">
                {livePnl !== null && (
                  <div className={`rounded-xl p-2.5 border ${livePnl >= 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                    <p className="text-xs text-gray-400">P&L · {liveStatus}</p>
                    <p className={`text-sm font-bold mt-0.5 ${livePnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {livePnl >= 0 ? '+' : ''}{livePnl.toFixed(2)}
                    </p>
                  </div>
                )}
                {liveRR !== null && (
                  <div className="rounded-xl p-2.5 border bg-gray-50 border-gray-100">
                    <p className="text-xs text-gray-400">R:R</p>
                    <p className="text-sm font-bold mt-0.5 text-gray-700">1:{liveRR}</p>
                  </div>
                )}
              </div>
            )}

            {/* Emotion */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Emotion</label>
              <div className="flex flex-wrap gap-1.5">
                {EMOTIONS.map((em) => (
                  <button key={em} type="button"
                    onClick={() => set('emotions', form.emotions === em ? '' : em)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      form.emotions === em
                        ? 'bg-gray-800 border-gray-800 text-white'
                        : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                    }`}>
                    {em}
                  </button>
                ))}
              </div>
            </div>

            {/* Trade Logic */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Trade Logic</label>
              <textarea className={`${inp} resize-none`} rows={2}
                placeholder="Setup, confluence, reasoning..."
                value={form.trade_logic} onChange={(e) => set('trade_logic', e.target.value)} />
            </div>

            {/* Chart Image */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Chart Image</label>
              <div onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl text-center transition-colors cursor-pointer ${
                  chartPreview ? 'border-gray-200 p-2' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 p-5'
                }`}>
                {chartPreview
                  ? <img src={chartPreview} alt="chart" className="max-h-28 mx-auto rounded-lg" />
                  : <div className="flex flex-col items-center gap-1.5 text-gray-400">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Upload size={13} />
                      </div>
                      <p className="text-xs text-gray-400">Click to upload chart</p>
                    </div>
                }
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setChartFile(file)
                  setChartPreview(URL.createObjectURL(file))
                }} />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                <p className="text-red-500 text-xs">{error}</p>
              </div>
            )}

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-2.5 shrink-0">
          <button type="button" onClick={onClose}
            className="flex-1 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button form="trade-form" type="submit" disabled={loading}
            className="flex-1 py-2 rounded-xl bg-gray-900 hover:bg-gray-700 disabled:opacity-40 text-white text-sm font-medium transition-colors">
            {loading ? 'Saving...' : trade ? 'Update Trade' : 'Add Trade'}
          </button>
        </div>

      </div>
    </div>
  )
}
