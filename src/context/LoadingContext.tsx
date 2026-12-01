'use client'

import { isBrowserCrawler } from '@/lib/crawler-ua'
import { shouldSkipIntro } from '@/lib/intro-splash'
import { usePathname } from 'next/navigation'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

type LoadingContextValue = {
  introComplete: boolean
  completeIntro: () => void
}

const LoadingContext = createContext<LoadingContextValue | null>(null)

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // Skip for SEO crawlers and CWV landings so first paint isn't gated on the splash.
  const [introComplete, setIntroComplete] = useState(
    () => isBrowserCrawler() || shouldSkipIntro(pathname)
  )

  const completeIntro = useCallback(() => {
    setIntroComplete(true)
  }, [])

  const value = useMemo(
    () => ({ introComplete, completeIntro }),
    [introComplete, completeIntro]
  )

  return <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
}

export function useLoadingContext() {
  const ctx = useContext(LoadingContext)
  if (!ctx) {
    throw new Error('useLoadingContext must be used within LoadingProvider')
  }
  return ctx
}
