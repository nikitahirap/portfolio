import { createContext, useContext, useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from '../lib/gsap'

export const LenisContext = createContext(null)
export const useLenisInstance = () => useContext(LenisContext)

/**
 * Smooth scroll (Lenis) synced with GSAP ScrollTrigger.
 * Scroll stays locked until `enabled` becomes true (after loader + intro).
 */
export function useLenis(enabled) {
  const [lenis, setLenis] = useState(null)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const instance = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    instance.stop()
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
    }
  }, [])

  useEffect(() => {
    if (!lenis) return
    const html = document.documentElement
    if (enabled) {
      lenis.start()
      html.classList.remove('is-locked')
      ScrollTrigger.refresh()
    } else {
      lenis.stop()
      html.classList.add('is-locked')
    }
  }, [lenis, enabled])

  return lenis
}
