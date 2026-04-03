'use client'

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, ReferenceLine } from 'recharts'
import { Trade } from '@/lib/types'
import { calculateEquityCurve } from '@/lib/calculations'

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const v = payload[0]?.value ?? 0
  const { date, symbol } = (payload[0]?.payload ?? {}) as { date: string; symbol: string }
  return (
    <div className="bg-white border border-gray-200 rounded-md p-2.5 text-xs shadow-sm">
      <p className="text-gray-500 font-medium mb-1">{date} · {symbol}</p>
      <p className={`font-semibold ${v >= 0 ? 'text-green-600' : 'text-red-500'}`}>
        {v >= 0 ? '+' : ''}{v?.toFixed(2)}
      </p>
    </div>
  )
}

export function PnlBarChart({ trades }: { trades: Trade[] }) {
  const data = calculateEquityCurve(trades)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-4">Trade P&L</h3>
      {data.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-gray-300 text-sm">No closed trades yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} barSize={32} barCategoryGap="20%" margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="index" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `#${v}`} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={50} tickFormatter={(v) => v.toFixed(0)} />
            <Tooltip content={CustomTooltip} />
            <ReferenceLine y={0} stroke="#e5e7eb" />
            <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.pnl >= 0 ? '#16a34a' : '#ef4444'} fillOpacity={0.75} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
