'use client'

import { useEffect, useState } from 'react'
import { useSettings } from '@/lib/settings-context'
import { supabase } from '@/lib/supabase'
import { DailyJournal } from '@/lib/types'

const MARKET_CONDITIONS = ['TRENDING', 'RANGING', 'VOLATILE', 'CHOPPY']
const MOODS = ['GOOD', 'NEUTRAL', 'DISTRACTED', 'TIRED', 'ANXIOUS', 'CONFIDENT']

interface Props {
  date: string
}

export function DailyNotes({ date }: Props) {
  const { settings } = useSettings()
  const dn = { enabled: false, preMarket: true, postMarket: true, marketCondition: true, mood: true }
  void settings
  const [entry, setEntry] = useState<DailyJournal | null>(null)
  const [form, setForm] = useState({
    pre_market: '',
    post_market: '',
    market_condition: '',
    mood: '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('daily_journal')
        .select('*')
        .eq('date', date)
        .single()
      if (data) {
        setEntry(data)
        setForm({
          pre_market: data.pre_market ?? '',
          post_market: data.post_market ?? '',
          market_condition: data.market_condition ?? '',
          mood: data.mood ?? '',
        })
      } else {
        setEntry(null)
        setForm({ pre_market: '', post_market: '', market_condition: '', mood: '' })
      }
    }
    load()
  }, [date])

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    setSaved(false)
  }

  async function handleSave() {
    setSaving(true)
    const payload = {
      date,
      pre_market: form.pre_market || null,
      post_market: form.post_market || null,
      market_condition: form.market_condition || null,
      mood: form.mood || null,
      updated_at: new Date().toISOString(),
    }
    if (entry) {
      await supabase.from('daily_journal').update(payload).eq('id', entry.id)
    } else {
      const { data } = await supabase.from('daily_journal').insert(payload).select().single()
      if (data) setEntry(data)
    }
    setSaving(false)
    setSaved(true)
  }

  if (!dn.enabled) return null

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-700 font-medium text-sm">Daily Notes — {date}</h3>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save'}
        </button>
      </div>

      <div className="space-y-3">
        {(dn.marketCondition || dn.mood) && (
          <div className="flex flex-wrap gap-4">
            {dn.marketCondition && (
              <div>
                <label className="label">Market Condition</label>
                <div className="flex flex-wrap gap-1.5">
                  {MARKET_CONDITIONS.map((mc) => (
                    <button key={mc} type="button"
                      onClick={() => set('market_condition', form.market_condition === mc ? '' : mc)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                        form.market_condition === mc
                          ? 'bg-gray-900 border-gray-900 text-white'
                          : 'border-gray-200 text-gray-500 hover:border-gray-400'
                      }`}
                    >
                      {mc}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {dn.mood && (
              <div>
                <label className="label">Mood</label>
                <div className="flex flex-wrap gap-1.5">
                  {MOODS.map((m) => (
                    <button key={m} type="button"
                      onClick={() => set('mood', form.mood === m ? '' : m)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                        form.mood === m
                          ? 'bg-gray-900 border-gray-900 text-white'
                          : 'border-gray-200 text-gray-500 hover:border-gray-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {dn.preMarket && (
          <div>
            <label className="label">Pre-Market Plan</label>
            <textarea className="input resize-none" rows={2}
              placeholder="Plan for today..."
              value={form.pre_market} onChange={(e) => set('pre_market', e.target.value)} />
          </div>
        )}

        {dn.postMarket && (
          <div>
            <label className="label">Post-Market Review</label>
            <textarea className="input resize-none" rows={2}
              placeholder="How did today go?"
              value={form.post_market} onChange={(e) => set('post_market', e.target.value)} />
          </div>
        )}
      </div>
    </div>
  )
}
