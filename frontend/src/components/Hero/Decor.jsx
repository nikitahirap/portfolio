/* Concentric cartoon rings + twinkling 4-point sparkles — pink & black */

// outer -> inner  (size in vmax, colours: inner fill, edge rim)
const RINGS = [
  { s: 165, a: "#0b0507", b: "#1a0a12", k: 0.25 },
  { s: 118, a: "#12070c", b: "#2a0f1e", k: 0.45 },
  { s: 80, a: "#1d0a15", b: "#4a1636", k: 0.7 },
  { s: 52, a: "#2e0f22", b: "#8a2a5e", k: 1 },
  { s: 33, a: "#5a1a40", b: "#e86bb0", k: 1.3 },
];

export function Rings() {
  return (
    <div className="rings" aria-hidden="true">
      {RINGS.map((r, i) => (
        <div className="ring-par js-ring-par" data-k={r.k} key={i}>
          <div
            className="ring js-ring"
            style={{ "--s": `${r.s}vmax`, "--a": r.a, "--b": r.b }}
          />
        </div>
      ))}
    </div>
  );
}

const SPARKS = [
  { x: 74, y: 51, s: 64, c: "#ff6fb5" },
  { x: 27.5, y: 74.5, s: 40, c: "#e8559e" },
  { x: 30, y: 35, s: 20, c: "#ffb3d9" },
  { x: 6.5, y: 17, s: 16, c: "#f78fc4" },
  { x: 92.5, y: 26.5, s: 16, c: "#f78fc4" },
  { x: 15.6, y: 77, s: 14, c: "#f78fc4" },
  { x: 61, y: 87, s: 12, c: "#ffb3d9" },
  { x: 86, y: 70, s: 12, c: "#ffb3d9" },
];

export function Sparkles() {
  return (
    <div className="sparks js-sparks" aria-hidden="true">
      {SPARKS.map((p, i) => (
        <svg
          key={i}
          className="spark js-spark"
          viewBox="0 0 100 100"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `calc(${p.s} / 1920 * 100vw + 6px)`,
          }}
        >
          <path
            d="M50 0 C54 38 62 46 100 50 C62 54 54 62 50 100 C46 62 38 54 0 50 C38 46 46 38 50 0Z"
            fill={p.c}
          />
        </svg>
      ))}
    </div>
  );
}
