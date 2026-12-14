import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import './Loader.css'

/**
 * Black screen + glitchy RGB % counter (real asset preloading).
 * At 100% it turns clean white, then glitches out into »»»» chevrons.
 */
export default function Loader({ assets = [], minDuration = 2.8, onDone }) {
  const root = useRef(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useGSAP(
    (context, contextSafe) => {
      const num = root.current.querySelector('.js-num')
      const chev = root.current.querySelector('.js-chev')
      const disc = root.current.querySelector('.js-disc')
      const reduce = prefersReducedMotion()

      /* ---------- real preloading ---------- */
      const total = assets.length + 1 // +1 = fonts
      const finished = new Set()
      const mark = (key) => finished.add(key)
      assets.forEach((src) => {
        if (/\.(mp4|webm|mov)$/i.test(src)) {
          const v = document.createElement('video')
          v.preload = 'auto'
          v.muted = true
          v.addEventListener('canplaythrough', () => mark(src), { once: true })
          v.addEventListener('error', () => mark(src), { once: true })
          v.src = src
        } else {
          const img = new Image()
          img.onload = img.onerror = () => mark(src)
          img.src = src
        }
      })
      if (document.fonts?.ready) document.fonts.ready.then(() => mark('__fonts'))
      else mark('__fonts')
      // never hang forever on a broken asset
      const safety = gsap.delayedCall(8, () => assets.forEach(mark) || mark('__fonts'))

      /* ---------- intro of the loader ---------- */
      gsap.set(chev, { autoAlpha: 0 })
      gsap.fromTo(num, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'steps(2)' })
      gsap.fromTo(disc, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay: 0.6 })
      gsap.to(disc, { rotation: 360, duration: 1.1, repeat: -1, ease: 'none' })

      /* ---------- RGB glitch jitter while counting ---------- */
      const jitter = gsap.to(num, {
        x: () => gsap.utils.random(-5, 5),
        skewX: () => gsap.utils.random(-16, 2),
        '--chroma': () => `${gsap.utils.random(1.5, 5)}px`,
        duration: 0.07,
        ease: 'steps(1)',
        repeat: -1,
        repeatRefresh: true,
      })

      /* ---------- counter ---------- */
      const start = performance.now()
      const state = { shown: 0 }
      let lastText = ''
      let ended = false

      const finish = contextSafe(() => {
        if (ended) return
        ended = true
        gsap.ticker.remove(update)
        safety.kill()
        jitter.kill()
        num.textContent = '100%'
        gsap.set(num, { x: 0, skewX: 0, '--chroma': '0px' })

        const tl = gsap.timeline({ onComplete: () => doneRef.current?.() })
        tl.to({}, { duration: reduce ? 0.1 : 0.55 }) // hold clean "100%"
          .to(num, { '--chroma': '6px', skewX: -25, x: 10, duration: 0.06, ease: 'steps(1)' })
          .set(num, { autoAlpha: 0 })
          .set(chev, { autoAlpha: 1 })
          .fromTo(
            chev,
            { x: -30, scaleX: 0.7, '--chroma': '4px' },
            { x: 90, scaleX: 1.5, '--chroma': '9px', duration: 0.45, ease: 'power3.in' },
          )
          .to(chev, { autoAlpha: 0, duration: 0.12, ease: 'steps(2)' }, '-=0.12')
          .to(disc, { autoAlpha: 0, duration: 0.2 }, '<')
      })

      function update() {
        const real = finished.size / total
        const time = Math.min((performance.now() - start) / 1000 / (reduce ? 0.6 : minDuration), 1)
        // stepped, "stuck at 1%... 5%..." feeling like an old machine booting
        const target = Math.min(real, time) * 100
        state.shown += (target - state.shown) * (Math.random() < 0.25 ? 0.18 : 0.02)
        const v = Math.floor(state.shown)
        const text = `${v}%`
        if (text !== lastText) {
          num.textContent = text
          lastText = text
        }
        if (real >= 1 && time >= 1 && state.shown > 99) finish()
      }
      gsap.ticker.add(update)

      return () => gsap.ticker.remove(update)
    },
    { scope: root },
  )

  return (
    <div className="loader" ref={root} aria-live="polite" aria-label="Loading">
      <span className="loader__disc js-disc" aria-hidden="true" />
      <div className="loader__num js-num">0%</div>
      <div className="loader__chev js-chev" aria-hidden="true">
        {'»»»»'}
      </div>
    </div>
  )
}
