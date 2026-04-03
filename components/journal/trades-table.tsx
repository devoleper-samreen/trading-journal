'use client'

import { useState, useEffect, useCallback } from 'react'
import { Pencil, Trash2, ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useSettings } from '@/lib/settings-context'
import { Trade } from '@/lib/types'
import { supabase } from '@/lib/supabase'

interface Props {
  trades: Trade[]
  onEdit: (trade: Trade) => void
  onDeleted: () => void
}

export function TradesTable({ trades, onEdit, onDeleted }: Props) {
  const { settings: s } = useSettings()
  const [previewIdx, setPreviewIdx] = useState<number | null>(null)

  const chartTrades = trades.filter((t) => t.chart_image)
  const previewImg = previewIdx !== null ? chartTrades[previewIdx]?.chart_image ?? null : null

  const prev = useCallback(() => setPreviewIdx((i) => (i !== null && i > 0 ? i - 1 : i)), [])
  const next = useCallback(() => setPreviewIdx((i) => (i !== null && i < chartTrades.length - 1 ? i + 1 : i)), [chartTrades.length])

  useEffect(() => {
    if (previewIdx === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'Escape') setPreviewIdx(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewIdx, prev, next])

  async function handleDelete(id: string) {
    if (!confirm('Delete this trade?')) return
    await supabase.from('trades').delete().eq('id', id)
    onDeleted()
  }

  if (trades.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center gap-2">
        <p className="text-gray-400 text-sm font-medium">No trades found</p>
        <p className="text-gray-300 text-xs">Add your first trade to get started</p>
      </div>
    )
  }

  return (
    <>
      {previewImg && previewIdx !== null && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setPreviewIdx(null)}
        >
          {/* Close */}
          <button
            onClick={() => setPreviewIdx(null)}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X size={18} />
          </button>

          {/* Counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-xs">
            {previewIdx + 1} / {chartTrades.length}
          </div>

          {/* Prev */}
          {previewIdx > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); prev() }}
              className="absolute left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <img
            src={previewImg}
            alt="chart"
            className="max-w-3xl max-h-[90vh] rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next */}
          {previewIdx < chartTrades.length - 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); next() }}
              className="absolute right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/80">
              {s.colRowNumber  && <th className="px-4 py-2.5 text-left font-medium text-gray-400 whitespace-nowrap">S.No.</th>}
              {s.colDate       && <th className="px-4 py-2.5 text-left font-medium text-gray-400 whitespace-nowrap">Date</th>}
              {s.colSymbol     && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Symbol</th>}
              {s.colTradeType  && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Type</th>}
              {s.colEntryPrice && <th className="px-4 py-2.5 text-left font-medium text-gray-400 whitespace-nowrap">Entry</th>}
              {s.colExitPrice  && <th className="px-4 py-2.5 text-left font-medium text-gray-400 whitespace-nowrap">Exit</th>}
              {s.colQuantity   && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Qty</th>}
              {s.colTimeframe  && <th className="px-4 py-2.5 text-left font-medium text-gray-400">TF</th>}
              {s.colRR         && <th className="px-4 py-2.5 text-left font-medium text-gray-400">R:R</th>}
              {s.colPnl        && <th className="px-4 py-2.5 text-left font-medium text-gray-400">P&L</th>}
              {s.colStatus     && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Status</th>}
              {s.colEmotions   && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Emotion</th>}
              {s.colTradeLogic && <th className="px-4 py-2.5 text-left font-medium text-gray-400 min-w-36">Logic</th>}
              {s.colChartImage && <th className="px-4 py-2.5 text-left font-medium text-gray-400">Chart</th>}
              <th className="px-4 py-2.5 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trades.map((t, idx) => (
              <tr key={t.id} className="group hover:bg-gray-50/60 transition-colors">

                {s.colRowNumber  && <td className="px-4 py-3 text-gray-300 tabular-nums">{idx + 1}</td>}
                {s.colDate       && <td className="px-4 py-3 text-gray-400 whitespace-nowrap tabular-nums">{t.date}</td>}
                {s.colSymbol     && <td className="px-4 py-3 font-semibold text-gray-900 tracking-wide">{t.symbol}</td>}

                {s.colTradeType && (
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      t.direction === 'LONG'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-600'
                    }`}>
                      {t.direction}
                    </span>
                  </td>
                )}

                {s.colEntryPrice && <td className="px-4 py-3 text-gray-700 tabular-nums">{t.entry_price}</td>}
                {s.colExitPrice  && <td className="px-4 py-3 text-gray-700 tabular-nums">{t.exit_price ?? <span className="text-gray-300">—</span>}</td>}
                {s.colQuantity   && <td className="px-4 py-3 text-gray-600 tabular-nums">{t.quantity}</td>}
                {s.colTimeframe  && <td className="px-4 py-3 text-gray-500">{t.timeframe ?? <span className="text-gray-300">—</span>}</td>}
                {s.colRR         && <td className="px-4 py-3 text-gray-600 tabular-nums">{t.rr ? `1:${t.rr}` : <span className="text-gray-300">—</span>}</td>}

                {s.colPnl && (
                  <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                    {t.pnl !== null && t.pnl !== undefined
                      ? <span className={t.pnl >= 0 ? 'text-green-600' : 'text-red-500'}>
                          {t.pnl >= 0 ? '+' : ''}{t.pnl.toFixed(2)}
                        </span>
                      : <span className="text-gray-300">—</span>
                    }
                  </td>
                )}

                {s.colStatus && (
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                      t.status === 'WIN'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-600'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                )}

                {s.colEmotions && (
                  <td className="px-4 py-3 text-gray-500">
                    {t.emotions
                      ? <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-500 text-xs">{t.emotions}</span>
                      : <span className="text-gray-300">—</span>
                    }
                  </td>
                )}

                {s.colTradeLogic && (
                  <td className="px-4 py-3 text-gray-500 max-w-44 truncate">
                    {t.trade_logic ?? <span className="text-gray-300">—</span>}
                  </td>
                )}

                {s.colChartImage && (
                  <td className="px-4 py-3">
                    {t.chart_image
                      ? <button onClick={() => setPreviewIdx(chartTrades.findIndex((c) => c.id === t.id))}
                          className="text-gray-400 hover:text-gray-700 transition-colors">
                          <ImageIcon size={13} />
                        </button>
                      : <span className="text-gray-300">—</span>
                    }
                  </td>
                )}

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(t)}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => handleDelete(t.id)}
                      className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
