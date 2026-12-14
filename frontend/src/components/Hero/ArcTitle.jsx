/** Big yellow cartoon title bent on an arc (each letter rotated + dropped). */
export default function ArcTitle({ text, bend = 0.42, tilt = 12 }) {
  const chars = [...text]
  const n = chars.length
  const mid = (n - 1) / 2
  const max = Math.max(mid, 1)

  return (
    <h1 className="arc-title" aria-label={text} style={{ '--len': n }}>
      {chars.map((c, i) => {
        const d = (i - mid) / max // -1 … 1
        const y = d * d * bend
        const r = d * tilt
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`arc-char${c === ' ' ? ' is-space' : ''}`}
            style={{ transform: `translateY(${y}em) rotate(${r}deg)` }}
          >
            <span className="arc-char__in">{c === ' ' ? ' ' : c}</span>
          </span>
        )
      })}
    </h1>
  )
}
