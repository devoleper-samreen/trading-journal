'use client'

import { useEffect, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/lib/types'
import { TradesTable } from '@/components/journal/trades-table'
import { TradeFormModal } from '@/components/journal/trade-form-modal'
import { Spinner } from '@/components/spinner'

export default function JournalPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTrade, setEditTrade] = useState<Trade | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'WIN' | 'LOSS'>('ALL')

  async function loadTrades() {
    const { data } = await supabase
      .from('trades')
      .select('*')
      .order('date', { ascending: false })
    setTrades(data ?? [])
    setLoading(false)
  }

  useEffect(() => { loadTrades() }, [])

  const filtered = trades.filter((t) => {
    const matchSearch = t.symbol.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus
    return matchSearch && matchStatus
  })

  const wins  = filtered.filter(t => t.status === 'WIN').length
  const losses = filtered.filter(t => t.status === 'LOSS').length
  const totalPnl = filtered.reduce((sum, t) => sum + (t.pnl ?? 0), 0)

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 font-semibold text-base">Journal</h1>
          <p className="text-gray-400 text-xs mt-0.5">Your complete trade history</p>
        </div>
        <button
          onClick={() => { setEditTrade(null); setModalOpen(true) }}
          className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
        >
          <Plus size={13} />
          Add Trade
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search symbol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg w-48 focus:outline-none focus:border-gray-400 transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5">
          {(['ALL', 'WIN', 'LOSS'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === f
                  ? f === 'WIN'  ? 'bg-green-50 text-green-700 border border-green-200'
                  : f === 'LOSS' ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-gray-100 text-gray-700 border border-gray-200'
                  : 'text-gray-400 hover:text-gray-600 border border-transparent'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Summary strip */}
      {!loading && filtered.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span>{filtered.length} trade{filtered.length !== 1 ? 's' : ''}</span>
          <span className="text-green-600 font-medium">{wins}W</span>
          <span className="text-red-500 font-medium">{losses}L</span>
          <span className={`font-semibold ${totalPnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {totalPnl >= 0 ? '+' : ''}{totalPnl.toFixed(2)} P&L
          </span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
          <TradesTable
            trades={filtered}
            onEdit={(t) => { setEditTrade(t); setModalOpen(true) }}
            onDeleted={loadTrades}
          />
        )}
      </div>

      {modalOpen && (
        <TradeFormModal
          trade={editTrade}
          onClose={() => setModalOpen(false)}
          onSaved={loadTrades}
        />
      )}
    </div>
  )
}
