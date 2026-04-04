'use client'

import { useEffect, useState, Fragment } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/lib/types'

function formatK(val: number): string {
  const abs = Math.abs(val)
  const str = abs >= 1000 ? `${(abs / 1000).toFixed(1)}K` : abs.toFixed(1)
  return (val < 0 ? '-' : '+') + str
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfWeek(year: number, month: number) {
  // 0=Sun,1=Mon...6=Sat — we want Mon=0
  const d = new Date(year, month, 1).getDay()
  return d === 0 ? 6 : d - 1
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export default function CalendarPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('trades').select('*')
      setTrades(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  // Group trades by date
  const byDate: Record<string, { count: number; pnl: number }> = {}
  trades.forEach((t) => {
    if (!byDate[t.date]) byDate[t.date] = { count: 0, pnl: 0 }
    byDate[t.date].count++
    byDate[t.date].pnl = parseFloat((byDate[t.date].pnl + (t.pnl ?? 0)).toFixed(2))
  })

  const daysInMonth = getDaysInMonth(year, month)
  const firstDow = getFirstDayOfWeek(year, month) // 0=Mon

  // Build calendar weeks (Mon–Fri only, show prev month overflow)
  // Each week is [Mon, Tue, Wed, Thu, Fri] as day numbers (0 = outside month)
  const weeks: (number | null)[][] = []
  let week: (number | null)[] = []

  // Fill leading empty days
  for (let i = 0; i < firstDow && i < 5; i++) week.push(null)

  for (let d = 1; d <= daysInMonth; d++) {
    const dow = (firstDow + d - 1) % 7 // 0=Mon
    if (dow > 4) continue // skip Sat/Sun
    week.push(d)
    if (week.length === 5) { weeks.push(week); week = [] }
  }
  if (week.length > 0) { while (week.length < 5) week.push(null); weeks.push(week) }

  // Month totals
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthTrades = trades.filter((t) => t.date.startsWith(monthPrefix))
  const monthPnl = monthTrades.reduce((s, t) => s + (t.pnl ?? 0), 0)

  // Week summary
  function weekSummary(w: (number | null)[]) {
    let count = 0, pnl = 0
    w.forEach((d) => {
      if (!d) return
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      if (byDate[key]) { count += byDate[key].count; pnl += byDate[key].pnl }
    })
    return { count, pnl: parseFloat(pnl.toFixed(2)) }
  }

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const monthName = new Date(year, month).toLocaleString('en', { month: 'long' })

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 font-semibold text-base">Calendar</h1>
          <p className="text-gray-400 text-xs mt-0.5">Monthly trade overview</p>
        </div>
        {!loading && (
          <div className="flex items-center gap-4 text-xs">
            <span className="text-gray-400">
              P/L: <span className={`font-semibold ${monthPnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {formatK(monthPnl)}
              </span>
            </span>
            <span className="text-gray-400">
              Trades: <span className="font-semibold text-gray-700">{monthTrades.length}</span>
            </span>
          </div>
        )}
      </div>

      {/* Calendar card */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {/* Month nav */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <button onClick={prevMonth} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-semibold text-gray-700">{monthName} {year}</span>
          <button onClick={nextMonth} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-6">
          {/* Header row */}
          {DAYS.map((d) => (
            <div key={d} className="px-3 py-2 text-center text-xs font-medium text-gray-400 border-b border-gray-100">
              {d}
            </div>
          ))}
          <div className="px-3 py-2 text-center text-xs font-medium text-orange-600 border-b border-gray-100 bg-orange-50">
            Summary
          </div>

          {/* Weeks */}
          {weeks.map((w, wi) => {
            const { count, pnl } = weekSummary(w)
            return (
              <Fragment key={wi}>
                {w.map((day, di) => {
                  const key = day
                    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    : null
                  const data = key ? byDate[key] : null
                  const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear()

                  return (
                    <div
                      key={`${wi}-${di}`}
                      className={`min-h-14 sm:min-h-20 p-1.5 sm:p-2.5 border-b border-r border-gray-100 last:border-r-0 ${
                        !day ? 'bg-gray-50/60' :
                        data ? data.pnl >= 0 ? 'bg-green-50/60' : 'bg-red-50/60' : ''
                      }`}
                    >
                      {day && (
                        <>
                          <p className={`text-[10px] sm:text-xs font-medium mb-1 ${isToday ? 'text-blue-500' : 'text-gray-400'}`}>
                            {day}
                          </p>
                          {data && (
                            <div className="text-center mt-1">
                              <p className={`text-xs sm:text-sm font-semibold ${data.pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                {data.count}
                              </p>
                              <p className={`text-[10px] sm:text-xs font-medium ${data.pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                {data.pnl >= 0 ? '+' : ''}{data.pnl.toFixed(1)}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )
                })}

                {/* Summary cell */}
                <div
                  className={`min-h-14 sm:min-h-20 p-1.5 sm:p-2.5 border-b border-gray-100 ${
                    count > 0 ? pnl >= 0 ? 'bg-green-100' : 'bg-red-100' : 'bg-gray-50'
                  }`}
                >
                  {count > 0 && (
                    <div className="flex flex-col items-end justify-center h-full gap-0.5">
                      <p className="text-xs text-gray-400">{count} trade{count !== 1 ? 's' : ''}</p>
                      <p className={`text-xs font-semibold ${pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {formatK(pnl)}
                      </p>
                    </div>
                  )}
                </div>
              </Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}
