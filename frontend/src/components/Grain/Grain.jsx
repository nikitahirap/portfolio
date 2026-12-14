import { useEffect, useRef } from 'react'
import { gsap, drawNoise, prefersReducedMotion } from '../../lib/gsap'

/** Animated film grain over the whole site (cheap: tiny canvas, scaled up). */
export default function Grain({ opacity = 0.08, fps = 14 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    drawNoise(ctx, canvas.width, canvas.height, 255)
    if (prefersReducedMotion()) return
    let last = 0
    const tick = (time) => {
      if (time - last < 1 / fps) return
      last = time
      drawNoise(ctx, canvas.width, canvas.height, 255)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [fps])

  return (
    <canvas
      ref={ref}
      width="220"
      height="220"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 900,
        pointerEvents: 'none',
        opacity,
        mixBlendMode: 'overlay',
        imageRendering: 'pixelated',
      }}
    />
  )
}
