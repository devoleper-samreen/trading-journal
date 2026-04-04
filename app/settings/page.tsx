'use client'

import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { useSettings, Settings } from '@/lib/settings-context'

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-[18px] w-8 shrink-0 rounded-full transition-colors duration-150 focus:outline-none ${
        enabled ? 'bg-gray-600' : 'bg-gray-200'
      }`}
    >
      <span className={`absolute top-[2px] h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-all duration-150 ${
        enabled ? 'left-[18px]' : 'left-[2px]'
      }`} />
    </button>
  )
}

function Row({ label, enabled, onChange }: {
  label: string
  enabled: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div
      onClick={() => onChange(!enabled)}
      className="flex items-center justify-between px-3 py-1.5 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-2">
        <span className={`w-1 h-1 rounded-full ${enabled ? 'bg-gray-600' : 'bg-gray-300'}`} />
        <p className={`text-xs ${enabled ? 'text-gray-700' : 'text-gray-400'}`}>{label}</p>
      </div>
      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  )
}

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const [symbolInput, setSymbolInput] = useState('')

  function set<K extends keyof Settings>(key: K, val: boolean) {
    updateSettings({ ...settings, [key]: val })
  }

  function addSymbol() {
    const sym = symbolInput.toUpperCase().trim()
    if (!sym || settings.symbols.includes(sym)) { setSymbolInput(''); return }
    updateSettings({ ...settings, symbols: [...settings.symbols, sym] })
    setSymbolInput('')
  }

  function removeSymbol(sym: string) {
    updateSettings({ ...settings, symbols: settings.symbols.filter(s => s !== sym) })
  }

  const s = settings
  const totalCols = Object.keys(s).filter((k) => k.startsWith('col')).length
  const enabledCount = Object.entries(s).filter(([k, v]) => k.startsWith('col') && v).length

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-gray-900 font-semibold text-base">Settings</h1>
        <p className="text-gray-400 text-xs mt-0.5">Manage symbols and journal table columns</p>
      </div>

      {/* Symbols */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">My Symbols</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Appear as suggestions in the trade form</p>
          </div>
          <div className="flex gap-2">
            <input
              value={symbolInput}
              onChange={(e) => setSymbolInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSymbol())}
              placeholder="e.g. EURUSD"
              className="bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs uppercase placeholder:normal-case placeholder:text-gray-300 focus:outline-none focus:border-gray-400 transition-colors w-36"
            />
            <button onClick={addSymbol}
              className="flex items-center gap-1 px-2.5 py-1 bg-gray-900 hover:bg-gray-700 text-white text-xs font-medium rounded-lg transition-colors">
              <Plus size={11} />
              Add
            </button>
          </div>
        </div>
        <div className="px-4 py-2.5 flex flex-wrap gap-1.5 min-h-10">
          {settings.symbols.length === 0
            ? <p className="text-xs text-gray-300 self-center">No symbols added yet</p>
            : settings.symbols.map((sym) => (
              <span key={sym}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-full transition-colors">
                {sym}
                <button onClick={() => removeSymbol(sym)}
                  className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={10} />
                </button>
              </span>
            ))
          }
        </div>
      </div>

      {/* Column toggles */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-gray-700">Journal Table Columns</p>
          <span className="text-xs text-gray-400">{enabledCount} / {totalCols} visible</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Col 1 */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Identity</p>
            </div>
            <Row label="Row Number"  enabled={s.colRowNumber}  onChange={(v) => set('colRowNumber', v)} />
            <Row label="Date"        enabled={s.colDate}       onChange={(v) => set('colDate', v)} />
            <Row label="Symbol"      enabled={s.colSymbol}     onChange={(v) => set('colSymbol', v)} />
            <Row label="Trade Type"  enabled={s.colTradeType}  onChange={(v) => set('colTradeType', v)} />
            <Row label="Entry Price" enabled={s.colEntryPrice} onChange={(v) => set('colEntryPrice', v)} />
            <Row label="Exit Price"  enabled={s.colExitPrice}  onChange={(v) => set('colExitPrice', v)} />
          </div>
          {/* Col 2 */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Risk & Size</p>
            </div>
            <Row label="Quantity"  enabled={s.colQuantity}  onChange={(v) => set('colQuantity', v)} />
            <Row label="Timeframe" enabled={s.colTimeframe} onChange={(v) => set('colTimeframe', v)} />
            <Row label="R:R"       enabled={s.colRR}        onChange={(v) => set('colRR', v)} />
            <Row label="P&L"       enabled={s.colPnl}       onChange={(v) => set('colPnl', v)} />
          </div>
          {/* Col 3 */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Analysis</p>
            </div>
            <Row label="Status"      enabled={s.colStatus}     onChange={(v) => set('colStatus', v)} />
            <Row label="Emotion"     enabled={s.colEmotions}   onChange={(v) => set('colEmotions', v)} />
            <Row label="Trade Logic" enabled={s.colTradeLogic} onChange={(v) => set('colTradeLogic', v)} />
            <Row label="Chart Image" enabled={s.colChartImage} onChange={(v) => set('colChartImage', v)} />
          </div>
        </div>
      </div>
    </div>
  )
}
