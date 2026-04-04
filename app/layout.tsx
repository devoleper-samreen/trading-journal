import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/navbar'
import { SettingsProvider } from '@/lib/settings-context'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'Trading Journal',
  description: 'Personal trading journal',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full bg-gray-50 text-gray-900 antialiased">
        <SettingsProvider>
          <Navbar />
          <main className="max-w-screen-xl mx-auto px-4 sm:px-8 py-4 sm:py-6">{children}</main>
        </SettingsProvider>
      </body>
    </html>
  )
}
