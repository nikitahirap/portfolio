/* ------------------------------------------------------------------
   SKILLS — rotating gear (pink & black theme)
   Each category sits on a gear tooth. Click a tooth, use the rail,
   the arrows / keyboard, or drag the gear to turn it.
   import './skills.css'
------------------------------------------------------------------- */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./skill.css";
export const SKILLS = [
  {
    code: "LANG",
    name: "Languages",
    items: ["Python", "JavaScript (ES6+)", "TypeScript", "PHP", "SQL"],
  },
  {
    code: "BACK",
    name: "Backend",
    items: [
      "Python (Flask)",
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT Authentication",
      "Role-Based Access Control",
    ],
  },
  {
    code: "FRNT",
    name: "Frontend",
    items: [
      "React.js",
      "Next.js",
      "Angular",
      "Electron",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "React Router",
      "Vite",
      "GSAP",
      "Zustand",
    ],
  },
  {
    code: "DATA",
    name: "Databases",
    items: ["MongoDB", "MongoDB Atlas", "PostgreSQL", "MySQL"],
  },
  {
    code: "INTG",
    name: "Integrations",
    items: [
      "Razorpay",
      "Nodemailer",
      "OTP Authentication",
      "Meta / WhatsApp API",
      "WhatsApp Campaigns",
      "Axios",
    ],
  },
  {
    code: "AI",
    name: "AI / LLM",
    items: [
      "AI Agents",
      "Local LLMs",
      "Ollama",
      "Qwen",
      "Llama",
      "Tool Calling",
      "Prompt Engineering",
      "Agent Memory",
      "Zod",
    ],
  },
  {
    code: "MKTG",
    name: "Digital Marketing",
    items: [
      "Google Ads",
      "Meta Ads (Facebook & Instagram)",
      "Audience & Keyword Targeting",
      "Budget Management",
    ],
  },
  {
    code: "ECOM",
    name: "E-commerce Ops",
    items: ["Shiprocket", "Shipway", "Order Fulfilment & Shipping"],
  },
  {
    code: "TOOL",
    name: "Tools & Deployment",
    items: [
      "Git",
      "GitHub",
      "Postman",
      "Docker",
      "Hostinger",
      "Vercel",
      "Render",
      "Netlify",
      "AWS",
      "Selenium",
    ],
  },
];

const N = SKILLS.length;
const STEP = 360 / N; // degrees between categories
const POINTER = 0; // active tooth points right (3 o'clock), toward the info panel

/* gear outline: `teeth` trapezoid teeth around the circle */
function gearPath(teeth, rOut, rIn, cx = 0, cy = 0) {
  const pts = [];
  const seg = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * seg - seg / 2;
    const base = seg * 0.18; // root half-gap
    const tip = seg * 0.12; // tip shoulder
    const angs = [
      [a + base, rIn],
      [a + base + tip, rOut],
      [a + seg - base - tip, rOut],
      [a + seg - base, rIn],
    ];
    angs.forEach(([ang, r]) =>
      pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]),
    );
  }
  return (
    "M" + pts.map((p) => p.map((n) => n.toFixed(2)).join(" ")).join(" L") + " Z"
  );
}

const pad = (n) => String(n).padStart(2, "0");

export default function Skills() {
  const [active, setActive] = useState(0);
  const [rot, setRot] = useState(POINTER); // cumulative gear rotation (deg)
  const [dragging, setDragging] = useState(false);
  const gearRef = useRef(null);
  const drag = useRef(null);

  // tooth i sits at angle i*STEP inside the gear; we need rot + i*STEP ≡ POINTER
  const goTo = useCallback((i) => {
    const idx = ((i % N) + N) % N;
    setActive(idx);
    setRot((prev) => {
      const target = POINTER - idx * STEP;
      let diff = (target - prev) % 360;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      return prev + diff; // shortest way round
    });
  }, []);

  const next = () => goTo(active + 1);
  const prev = () => goTo(active - 1);

  useEffect(() => {
    const onKey = (e) => {
      if (!gearRef.current) return;
      const r = gearRef.current
        .closest(".skills__stage")
        .getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return; // only when on screen
      if (e.key === "ArrowRight" || e.key === "ArrowDown") goTo(active + 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") goTo(active - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [active, goTo]);

  /* ---------- drag to spin ---------- */
  const angleAt = (e) => {
    const r = gearRef.current.getBoundingClientRect();
    return (
      (Math.atan2(
        e.clientY - (r.top + r.height / 2),
        e.clientX - (r.left + r.width / 2),
      ) *
        180) /
      Math.PI
    );
  };

  const onDown = (e) => {
    if (e.target.closest(".gear__tooth-hit")) return; // let clicks on teeth through
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: angleAt(e), rot0: rot };
    setDragging(true);
  };

  const onMove = (e) => {
    if (!drag.current) return;
    let d = angleAt(e) - drag.current.start;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const r = drag.current.rot0 + d;
    drag.current.start = angleAt(e);
    drag.current.rot0 = r;
    setRot(r);
    const idx = Math.round((POINTER - r) / STEP);
    setActive(((idx % N) + N) % N);
  };

  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    const idx = Math.round((POINTER - rot) / STEP);
    setActive(((idx % N) + N) % N);
    setRot(POINTER - idx * STEP); // snap
  };

  /* ---------- static svg geometry ---------- */
  const geo = useMemo(
    () => ({
      outer: gearPath(N * 2, 200, 176),
      inner: gearPath(12, 78, 66),
      ticks: Array.from({ length: 120 }, (_, i) => i),
    }),
    [],
  );

  const cat = SKILLS[active];

  return (
    <section className="skills" id="skills" aria-label="Skills">
      <div className="skills__stage">
        {/* top status bar */}
        <div className="skills__hud" aria-hidden="true">
          <span>SKILLS</span>
          <span>
            SYS <b>{pad(active + 1)}</b>/{pad(N)}
          </span>
          <span>
            MODULES <b>{SKILLS.reduce((t, c) => t + c.items.length, 0)}</b>
          </span>
        </div>

        <p className="skills__ghost" aria-hidden="true">
          {cat.code}
        </p>

        {/* ---------- the gear ---------- */}
        <div className="skills__gear-wrap">
          <div
            ref={gearRef}
            className={`gear${dragging ? " is-dragging" : ""}`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {/* fixed tick ring + pointer (does not rotate) */}
            <svg
              className="gear__ticks"
              viewBox="-260 -260 520 520"
              aria-hidden="true"
            >
              {geo.ticks.map((i) => {
                const a = (i * 3 * Math.PI) / 180;
                const long = i % 10 === 0;
                const r1 = 236;
                const r2 = long ? 252 : 244;
                return (
                  <line
                    key={i}
                    x1={Math.cos(a) * r1}
                    y1={Math.sin(a) * r1}
                    x2={Math.cos(a) * r2}
                    y2={Math.sin(a) * r2}
                    className={long ? "tick tick--long" : "tick"}
                  />
                );
              })}
              <circle r="226" className="gear__track" />
              <path
                d="M 258 0 L 272 -10 L 272 10 Z"
                className="gear__pointer"
              />
            </svg>

            {/* rotating big gear */}
            <svg
              className="gear__main"
              viewBox="-260 -260 520 520"
              style={{ transform: `rotate(${rot}deg)` }}
            >
              <defs>
                <radialGradient id="gearFill" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#3a1228" />
                  <stop offset="70%" stopColor="#170810" />
                  <stop offset="100%" stopColor="#0b0407" />
                </radialGradient>
              </defs>

              <path
                d={geo.outer}
                className="gear__body"
                fill="url(#gearFill)"
              />

              {/* concentric pink contour lines */}
              {[160, 146, 132, 118, 104].map((r) => (
                <circle key={r} r={r} className="gear__contour" />
              ))}

              {/* spokes */}
              {Array.from({ length: 6 }, (_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                  x2={Math.cos((i * Math.PI) / 3) * 170}
                  y2={Math.sin((i * Math.PI) / 3) * 170}
                  className="gear__spoke"
                />
              ))}

              {/* category labels on teeth */}
              {SKILLS.map((c, i) => {
                const deg = i * STEP;
                return (
                  <g
                    key={c.code}
                    transform={`rotate(${deg})`}
                    className={`gear__tooth${i === active ? " is-active" : ""}`}
                  >
                    <rect
                      className="gear__tooth-hit"
                      x="150"
                      y="-22"
                      width="60"
                      height="44"
                      rx="6"
                      onClick={() => goTo(i)}
                      role="button"
                      tabIndex={-1}
                      aria-label={c.name}
                    />
                    <text x="180" y="4" className="gear__label">
                      {pad(i + 1)}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* counter-rotating hub gear */}
            <svg
              className="gear__hub"
              viewBox="-100 -100 200 200"
              style={{ transform: `rotate(${-rot * 2.6}deg)` }}
              aria-hidden="true"
            >
              <path d={geo.inner} className="gear__hub-body" />
              <circle r="40" className="gear__hub-ring" />
            </svg>

            {/* hub readout (does not rotate) */}
            <div className="gear__core">
              <span>{cat.code}</span>
              <b>{pad(cat.items.length)}</b>
            </div>
          </div>

          <div className="skills__arrows">
            <button type="button" onClick={prev} aria-label="Previous category">
              ←
            </button>
            <button type="button" onClick={next} aria-label="Next category">
              →
            </button>
          </div>
        </div>

        {/* ---------- active category ---------- */}
        <div className="skills__info" aria-live="polite">
          <p className="skills__num">
            <span className="skills__num-a">{pad(active + 1)}</span> / {pad(N)}{" "}
            — {cat.code}
          </p>
          <h2 className="skills__title" key={`t${active}`}>
            {cat.name}
          </h2>
          <ul className="skills__chips" key={`c${active}`}>
            {cat.items.map((s, i) => (
              <li className="skill-chip" key={s} style={{ "--i": i }}>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- right rail ---------- */}
        <nav className="srail" aria-label="Skill categories">
          <div className="srail__track">
            <div
              className="srail__fill"
              style={{ transform: `scaleY(${(active + 1) / N})` }}
            />
          </div>
          {SKILLS.map((c, i) => (
            <button
              key={c.code}
              type="button"
              className={`srail__item${i === active ? " is-active" : ""}`}
              onClick={() => goTo(i)}
              aria-current={i === active ? "true" : undefined}
            >
              {pad(i + 1)}
              <span className="srail__name">{c.name}</span>
            </button>
          ))}
        </nav>

        <p className="skills__hint" aria-hidden="true">
          Drag the gear · ← → to turn
        </p>
      </div>
    </section>
  );
}
