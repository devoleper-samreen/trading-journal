'use client'

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts'
import { Trade } from '@/lib/types'
import { calculateEquityCurve } from '@/lib/calculations'

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const cumulative = payload[0]?.value ?? 0
  const { pnl, date, symbol } = (payload[0]?.payload ?? {}) as { pnl: number; date: string; symbol: string }
  return (
    <div className="bg-white border border-gray-200 rounded-md p-2.5 text-xs shadow-sm">
      <p className="text-gray-500 font-medium mb-1">{date} · {symbol}</p>
      <p className={`font-semibold ${cumulative >= 0 ? 'text-green-600' : 'text-red-500'}`}>
        Equity: {cumulative >= 0 ? '+' : ''}{cumulative?.toFixed(2)}
      </p>
      <p className={`${pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
        Trade: {pnl >= 0 ? '+' : ''}{pnl?.toFixed(2)}
      </p>
    </div>
  )
}

export function EquityChart({ trades }: { trades: Trade[] }) {
  const data = calculateEquityCurve(trades)
  const isPositive = data.length === 0 || (data[data.length - 1]?.cumulative ?? 0) >= 0

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-4">Equity Curve</h3>
      {data.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-gray-300 text-sm">No closed trades yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="index" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `#${v}`} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={50} tickFormatter={(v) => v.toFixed(0)} />
            <Tooltip content={CustomTooltip} />
            <ReferenceLine y={0} stroke="#e5e7eb" strokeDasharray="4 4" />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke={isPositive ? '#16a34a' : '#ef4444'}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, fill: isPositive ? '#16a34a' : '#ef4444' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
