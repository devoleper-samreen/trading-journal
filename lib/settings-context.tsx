'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export interface Settings {
  symbols: string[]
  colRowNumber: boolean
  colDate: boolean
  colSymbol: boolean
  colTradeType: boolean
  colEntryPrice: boolean
  colExitPrice: boolean
  colQuantity: boolean
  colTimeframe: boolean
  colRR: boolean
  colPnl: boolean
  colStatus: boolean
  colEmotions: boolean
  colTradeLogic: boolean
  colChartImage: boolean
}

export const defaultSettings: Settings = {
  symbols: ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'NIFTY', 'BTCUSD'],
  colRowNumber: true,
  colDate: true,
  colSymbol: true,
  colTradeType: true,
  colEntryPrice: true,
  colExitPrice: true,
  colQuantity: true,
  colTimeframe: true,
  colRR: true,
  colPnl: true,
  colStatus: true,
  colEmotions: true,
  colTradeLogic: true,
  colChartImage: true,
}

interface SettingsContextType {
  settings: Settings
  updateSettings: (s: Settings) => void
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  updateSettings: () => {},
})

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tj-settings')
      if (saved) {
        const parsed = JSON.parse(saved)
        setSettings({ ...defaultSettings, ...parsed })
      }
    } catch {}
    setLoaded(true)
  }, [])

  const updateSettings = (s: Settings) => {
    setSettings(s)
    localStorage.setItem('tj-settings', JSON.stringify(s))
  }

  if (!loaded) return null

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
