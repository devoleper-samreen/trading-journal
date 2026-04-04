'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/lib/types'
import { Spinner } from '@/components/spinner'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { EquityChart } from '@/components/dashboard/equity-chart'
import { PnlBarChart } from '@/components/dashboard/pnl-bar-chart'
import { DailyPnlChart } from '@/components/dashboard/daily-pnl-chart'
import { EmotionChart } from '@/components/dashboard/emotion-chart'

export default function DashboardPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('trades')
        .select('*')
        .order('date', { ascending: true })
      setTrades(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-gray-900 font-semibold text-base">Dashboard</h1>
        <p className="text-gray-400 text-xs mt-0.5">Performance overview from your journal</p>
      </div>

      <StatsCards trades={trades} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <EquityChart trades={trades} />
        <PnlBarChart trades={trades} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <DailyPnlChart trades={trades} />
        <EmotionChart trades={trades} />
      </div>
    </div>
  )
}
