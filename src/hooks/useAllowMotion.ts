'use client'

import { useEffect, useState } from 'react'

/**
 * Motion is off during SSR / the first client paint and when the user prefers
 * reduced motion. That keeps Framer from streaming style="opacity:0" into the
 * raw HTML (GSC soft-404 blank cream screenshots).
 */
export function useAllowMotion(): boolean {
  const [allow, setAllow] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setAllow(!mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return allow
}

/** Fade/rise entrance — opacity + transform only (no layout). */
export function fadeUpMotion(
  allowMotion: boolean,
  opts?: { y?: number; delay?: number; duration?: number }
) {
  const y = opts?.y ?? 12
  const delay = opts?.delay ?? 0
  const duration = opts?.duration ?? 0.45

  if (!allowMotion) {
    return { initial: false as const }
  }

  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true as const },
    transition: { duration, delay },
  }
}

/** Mount entrance (heroes) — same SSR-safe gate. */
export function fadeInMotion(
  allowMotion: boolean,
  opts?: { y?: number; delay?: number; duration?: number }
) {
  const y = opts?.y ?? 10
  const delay = opts?.delay ?? 0
  const duration = opts?.duration ?? 0.55

  if (!allowMotion) {
    return { initial: false as const, animate: { opacity: 1, y: 0 } }
  }

  return {
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration, delay },
  }
}
