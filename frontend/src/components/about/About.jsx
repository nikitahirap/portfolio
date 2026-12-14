import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import { site } from "../../config/site";
import { useLenisInstance } from "../../hooks/useLenis";
import "./About.css";

/* ------------------------------------------------------------------
   ABOUT — pinned story around a glowing CRT "portal".
   All text lives in site.about.
------------------------------------------------------------------- */
const a = site.about || {};
const bio = a.bio || [];
const skills = a.skills || [];
const facts = a.facts || [];
const timeline = a.timeline || [];
const half = Math.ceil(skills.length / 2);
const NAME = site.name || "me";

const intro = a.intro || ["Hi, I'm", NAME];
// what the little AI agent types in the intro
const agent = (a.agent || [`Hi, I'm ${NAME} 👋`, bio[0]]).filter(Boolean);
const agentName = a.agentName || `${site.logo || "NH"}-agent`;
// story shows the rest of the bio (bio[0] is already typed by the agent)
const storyBio = a.agent ? bio : bio.slice(1);

const statement = a.statement || [
  a.hello || "Hello there.",
  a.title || "About me",
];
const caps = a.capabilities || [
  { tag: "// things I build", title: "Build", items: skills.slice(0, half) },
  { tag: "// things I use", title: "Toolkit", items: skills.slice(half) },
];
const place = a.location || null; // { code, name, text, tz, lat, lon }
const TZ = place?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone;

const LABELS = {
  intro: "About",
  story: "Story",
  statement: "Manifesto",
  skills: "Skills",
  episodes: "Episodes",
  contact: "Say hi",
};

const ORB = {
  intro: { amp: 0, glow: 0, split: 0, photo: 1 },
  story: { amp: 2, glow: 1, split: 0, photo: 0 },
  statement: { amp: 7, glow: 0.25, split: 0, photo: 0 },
  skills: { amp: 1, glow: 0.2, split: 1, photo: 0 },
  episodes: { amp: 4, glow: 0.5, split: 0, photo: 0 },
  contact: { amp: 0, glow: 0.7, split: 0, photo: 1 },
};

const CH = [
  "intro",
  storyBio.length && "story",
  "statement",
  skills.length && "skills",
  (timeline.length || facts.length) && "episodes",
  "contact",
].filter(Boolean);
const COUNT = CH.length;
const STEP = 90; // svh of scrolling per chapter

const TAU = Math.PI * 2;
const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+/";

function zoneName(tz) {
  try {
    return (
      new Intl.DateTimeFormat("en-GB", { timeZone: tz, timeZoneName: "short" })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")?.value || tz
    );
  } catch {
    return tz;
  }
}

function clockText(tz) {
  try {
    return new Date().toLocaleTimeString("en-GB", { timeZone: tz });
  } catch {
    return new Date().toLocaleTimeString("en-GB");
  }
}

function scramble(el, text) {
  if (!el) return;
  if (el._sc) el._sc.kill();
  const st = { p: 0 };
  const up = text.toUpperCase();
  el._sc = gsap.to(st, {
    p: 1,
    duration: 0.7,
    ease: "none",
    onUpdate: () => {
      const n = Math.floor(st.p * up.length);
      el.textContent =
        up.slice(0, n) +
        [...up.slice(n)]
          .map((c) =>
            c === " " ? " " : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0],
          )
          .join("");
    },
    onComplete: () => (el.textContent = up),
  });
}

function Words({ text }) {
  return String(text || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => (
      <span className="w" key={i}>
        {w}{" "}
      </span>
    ));
}

/* ---------- the portal, drawn on a 2D canvas ---------- */
function drawOrb(ctx, size, t, o, img, col) {
  const c = size / 2;
  const R = c - 2;
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, R, 0, TAU);
  ctx.clip();

  const bg = ctx.createRadialGradient(c, c * 0.8, 0, c, c, R);
  bg.addColorStop(0, "#3a1430");
  bg.addColorStop(1, "#0d050b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  const ringA = 1 - o.photo;
  if (ringA > 0.01) {
    const RINGS = 15;
    const STEPS = 90;
    ctx.lineWidth = 1.2;
    for (let k = 1; k <= RINGS; k++) {
      const base = (k / RINGS) * R * 0.92;
      const amp = o.amp * (0.3 + k / RINGS);
      for (let side = 0; side < 2; side++) {
        ctx.setLineDash(side === 0 && o.split > 0.5 ? [1.5, 4] : []);
        ctx.globalAlpha =
          ringA *
          (side === 1 ? 1 - o.split * 0.75 : 1) *
          (0.35 + (0.65 * k) / RINGS);
        ctx.strokeStyle = side === 0 && o.split > 0.01 ? col.yellow : col.pink;
        ctx.beginPath();
        for (let j = 0; j <= STEPS; j++) {
          const ang = Math.PI / 2 + side * Math.PI + (j / STEPS) * Math.PI;
          const r =
            base +
            Math.sin(ang * 3 + t * 0.9 + k * 0.5) * amp +
            Math.sin(ang * 7 - t * 1.4 + k) * amp * 0.35;
          const x = c + Math.cos(ang) * r;
          const y = c + Math.sin(ang) * r;
          if (j) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }

    if (o.split > 0.01) {
      ctx.setLineDash([]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(c, 0, c, size);
      ctx.clip();
      ctx.globalAlpha = ringA * o.split * 0.9;
      ctx.strokeStyle = col.cream;
      ctx.lineWidth = 1;
      const spin = (t * 0.25) % 1;
      for (let m = 0; m < 8; m++) {
        const ph = ((m + spin) / 8) * Math.PI;
        ctx.beginPath();
        ctx.ellipse(c, c, Math.abs(Math.cos(ph)) * R, R, 0, 0, TAU);
        ctx.stroke();
      }
      for (let l = -3; l <= 3; l++) {
        const y = c + (l / 4) * R;
        const hw = Math.sqrt(Math.max(0, R * R - (y - c) ** 2));
        ctx.beginPath();
        ctx.moveTo(c - hw, y);
        ctx.lineTo(c + hw, y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  if (o.photo > 0.01) {
    ctx.setLineDash([]);
    ctx.globalAlpha = o.photo;
    if (img && img.complete && img.naturalWidth) {
      const s = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    } else {
      const g = ctx.createRadialGradient(c, c * 0.8, 0, c, c, R);
      g.addColorStop(0, "#ed78ad");
      g.addColorStop(0.7, "#8a2a5e");
      g.addColorStop(1, "#3b1230");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      ctx.font = `${Math.round(size * 0.3)}px ${col.font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = size * 0.012;
      ctx.strokeStyle = "#541a3b";
      ctx.strokeText(col.logo, c, c);
      ctx.fillStyle = "#fff0f7";
      ctx.fillText(col.logo, c, c);
    }
  }
  ctx.restore();

  if (o.glow > 0.01) {
    ctx.save();
    ctx.setLineDash([]);
    ctx.globalAlpha = o.glow;
    ctx.strokeStyle = col.yellow;
    ctx.lineWidth = size * 0.018;
    ctx.shadowColor = col.yellow;
    ctx.shadowBlur = size * 0.06;
    ctx.beginPath();
    for (let j = 0; j <= 120; j++) {
      const ang = (j / 120) * TAU;
      const r = R * 0.78 + Math.sin(ang * 5 + t * 2) * size * 0.006;
      const x = c + Math.cos(ang) * r;
      const y = c + Math.sin(ang) * r;
      if (j) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  ctx.setLineDash([]);
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = col.cream;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(c, c, R - 1, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export default function About() {
  const root = useRef(null);
  const canvas = useRef(null);
  const state = useRef({ index: -1, orb: { ...ORB.intro } });

  const lenis = useLenisInstance();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  /* ---------- big words: shrink until they fit (never cut off) ---------- */
  useEffect(() => {
    const el = root.current;
    const fit = () => {
      el.querySelectorAll(".js-fit").forEach((n) => {
        n.style.fontSize = "";
        let size = parseFloat(getComputedStyle(n).fontSize);
        let guard = 0;
        while (n.scrollWidth > n.clientWidth + 1 && size > 18 && guard++ < 40) {
          size *= 0.93;
          n.style.fontSize = `${size}px`;
        }
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /* ---------- scroll → chapter ---------- */
  useGSAP(
    () => {
      const s = state.current;
      const el = root.current;
      const chEls = [...el.querySelectorAll(".ab__ch")];
      const words = chEls.map((c) => [...c.querySelectorAll(".w")]);
      const lit = chEls.map(() => -1);
      const pctEl = el.querySelector(".js-pct");
      const nextEl = el.querySelector(".js-next");
      const labelEl = el.querySelector(".js-label");
      const arcEl = el.querySelector(".js-arc");
      s.index = -1;

      /* --- AI agent typing in the intro --- */
      const agentEl = el.querySelector(".js-agent");
      const typed = agentEl ? [...agentEl.querySelectorAll(".js-typed")] : [];
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let typing = null;

      const typeAgent = () => {
        if (!agentEl) return;
        typing?.kill();
        typed.forEach((t) => {
          t.textContent = "";
          t.classList.remove("is-typing");
        });
        agentEl.classList.remove("is-done");

        if (reduce) {
          typed.forEach((t, k) => (t.textContent = agent[k]));
          agentEl.classList.add("is-done");
          return;
        }

        const tl = gsap.timeline({ delay: 0.5 });
        tl.add(() => agentEl.classList.add("is-thinking"))
          .to({}, { duration: 0.8 })
          .add(() => agentEl.classList.remove("is-thinking"));

        typed.forEach((t, k) => {
          const chars = [...agent[k]];
          const o = { n: 0 };
          tl.to(o, {
            n: chars.length,
            duration: Math.min(2.6, chars.length * 0.022),
            ease: "none",
            onStart: () => {
              typed.forEach((x) => x.classList.remove("is-typing"));
              t.classList.add("is-typing");
            },
            onUpdate: () =>
              (t.textContent = chars.slice(0, Math.round(o.n)).join("")),
          }).to({}, { duration: 0.3 });
        });

        tl.add(() => {
          typed.forEach((x) => x.classList.remove("is-typing"));
          agentEl.classList.add("is-done");
        });
        typing = tl;
      };

      const show = (i, dir) => {
        const prev = s.index;
        s.index = i;
        const key = CH[i];
        const first = prev < 0;

        if (!first) {
          const o = chEls[prev];
          const items = o.querySelectorAll(".js-a, .js-slice");
          gsap.killTweensOf([o, ...items]);
          gsap.to(items, {
            autoAlpha: 0,
            y: -dir * 30,
            duration: 0.35,
            stagger: 0.02,
            ease: "power2.in",
          });
          gsap.set(o, { autoAlpha: 0, delay: 0.45 });
          if (CH[prev] === "intro") typing?.kill();
        }

        const n = chEls[i];
        const items = n.querySelectorAll(".js-a");
        const slices = n.querySelectorAll(".js-slice");
        gsap.killTweensOf([n, ...items, ...slices]);
        gsap.set(n, { autoAlpha: 1 });
        gsap.fromTo(
          slices,
          {
            autoAlpha: 0,
            y: dir * 30,
            skewX: dir * -10,
            clipPath: "inset(50% 0% 50% 0%)",
          },
          {
            autoAlpha: 1,
            y: 0,
            skewX: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            delay: first ? 0 : 0.3,
          },
        );
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: dir * 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.05,
            delay: first ? 0.1 : 0.4,
          },
        );

        if (key === "intro") typeAgent();

        scramble(labelEl, LABELS[key]);
        if (nextEl)
          nextEl.textContent = (
            i < COUNT - 1 ? LABELS[CH[i + 1]] : "Work"
          ).toUpperCase();
        gsap.to(s.orb, {
          ...ORB[key],
          duration: 1.4,
          ease: "expo.out",
          overwrite: true,
        });
      };

      const update = () => {
        const r = el.getBoundingClientRect();
        const len = Math.max(1, el.offsetHeight - window.innerHeight);
        const p = gsap.utils.clamp(0, 1, -r.top / len);
        const f = p * COUNT;
        const i = Math.min(COUNT - 1, Math.floor(f));
        const lp = Math.min(1, f - i);

        if (i !== s.index) show(i, s.index < 0 || i > s.index ? 1 : -1);

        if (pctEl)
          pctEl.textContent = String(Math.round(p * 100)).padStart(3, "0");
        if (arcEl) arcEl.style.setProperty("--p", lp.toFixed(3));

        const ws = words[i];
        if (ws.length) {
          const k = gsap.utils.clamp(0, 1, (lp - 0.05) / 0.55);
          const n = Math.round(k * ws.length);
          if (n !== lit[i]) {
            ws.forEach((w, j) => w.classList.toggle("on", j < n));
            lit[i] = n;
          }
        }
      };

      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        typing?.kill();
        gsap.killTweensOf(s.orb);
        if (labelEl?._sc) labelEl._sc.kill();
      };
    },
    { scope: root },
  );

  /* ---------- portal canvas, clock, mouse parallax ---------- */
  useEffect(() => {
    const s = state.current;
    const el = root.current;
    const cvs = canvas.current;
    const ctx = cvs.getContext("2d");
    const css = getComputedStyle(el);
    const col = {
      pink: "#ff7dbe",
      yellow: css.getPropertyValue("--yellow").trim() || "#ffd23f",
      cream: css.getPropertyValue("--cream").trim() || "#f6e4c2",
      font: css.getPropertyValue("--font-title").trim() || "sans-serif",
      logo: site.logo || NAME.slice(0, 2),
    };

    let img = null;
    if (a.photo) {
      img = new Image();
      img.src = a.photo;
    }

    let size = 0;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = cvs.getBoundingClientRect().width;
      cvs.width = Math.round(size * dpr);
      cvs.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cvs);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);

    const clockEl = el.querySelector(".js-clock");
    const zoneEl = el.querySelector(".js-zone");
    if (zoneEl) zoneEl.textContent = zoneName(TZ);
    let lastClock = -1;

    const tick = (time) => {
      if (!visible || !size) return;
      drawOrb(ctx, size, time, s.orb, img, col);
      if (time - lastClock >= 1) {
        lastClock = time;
        if (clockEl) clockEl.textContent = clockText(TZ);
      }
    };
    gsap.ticker.add(tick);

    const fine = window.matchMedia("(pointer: fine)").matches;
    const orbEl = el.querySelector(".js-orb");
    const chapters = el.querySelector(".ab__chapters");
    const q = (t, p, d) =>
      gsap.quickTo(t, p, { duration: d, ease: "power3.out" });
    const rx = q(orbEl, "rotationX", 1);
    const ry = q(orbEl, "rotationY", 1);
    const cx = q(chapters, "x", 1.2);
    const cy = q(chapters, "y", 1.2);
    const onMove = (e) => {
      if (!fine) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rx(-ny * 10);
      ry(nx * 12);
      cx(nx * -12);
      cy(ny * -8);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const go = (e, href) => {
    e.preventDefault();
    if (lenisRef.current) lenisRef.current.scrollTo(href, { duration: 1.6 });
    else document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  const anchorTop = (key) => `${Math.max(0, CH.indexOf(key)) * STEP + 5}svh`;

  return (
    <section
      className="ab"
      id="about"
      ref={root}
      style={{ height: `${COUNT * STEP + 100}svh` }}
    >
      {CH.includes("skills") && (
        <span
          id="skills"
          className="ab__anchor"
          style={{ top: anchorTop("skills") }}
        />
      )}

      <div className="ab__stage">
        <div className="ab__bg" aria-hidden="true" />
        <div className="ab__swirl" aria-hidden="true" />

        <div className="ab__frame" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="ab__top" aria-hidden="true">
          <span className="ab__spark">✦</span>
          <span className="ab__label js-label">ABOUT</span>
        </div>

        <div className="ab__orb-wrap" aria-hidden="true">
          <div className="ab__orb js-orb">
            <div className="ab__ticks" />
            <div className="ab__arc js-arc" />
            <div className="ab__disc">
              <canvas ref={canvas} />
            </div>
          </div>
        </div>

        <div className="ab__chapters">
          {CH.map((key, ci) => (
            <div key={key} className={`ab__ch ab__ch--${key}`} data-ch={ci}>
              {key === "intro" && (
                <>
                  <h2 className="ab__big ab__big--l js-slice js-fit">
                    {intro[0]} <em>✦</em>
                  </h2>
                  <h2 className="ab__big ab__big--r js-slice js-fit">
                    {intro[1]}
                  </h2>

                  {/* AI agent chat bubble */}
                  <div className="ab__agent js-a js-agent">
                    <div className="ab__agent-head">
                      <i />
                      <b>{agentName}</b>
                      <span className="ab__agent-status">online</span>
                    </div>
                    <div className="ab__agent-body">
                      <span className="ab__agent-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      {agent.map((t, k) => (
                        <p
                          key={k}
                          className={`ab__agent-line ab__agent-line--${k ? "b" : "a"}`}
                          aria-hidden="true"
                        >
                          <span className="ab__agent-ghost">{t}</span>
                          <span className="ab__agent-typed js-typed" />
                        </p>
                      ))}
                      <span className="ab__sr">{agent.join(" ")}</span>
                    </div>
                    <p className="ab__agent-hint">
                      scroll to continue <span>↓</span>
                    </p>
                  </div>
                </>
              )}

              {key === "story" && (
                <>
                  <p className="ab__story ab__story--a js-a">
                    <Words text={storyBio[0]} />
                  </p>
                  {storyBio.length > 1 && (
                    <p className="ab__story ab__story--b js-a">
                      <Words text={storyBio.slice(1).join(" ")} />
                    </p>
                  )}
                </>
              )}

              {key === "statement" && (
                <h2 className="ab__statement">
                  <span className="ab__st-1 js-slice">
                    <Words text={statement[0]} />
                  </span>
                  <span className="ab__st-2 js-slice">
                    <Words text={statement[1]} />
                  </span>
                </h2>
              )}

              {key === "skills" &&
                caps.slice(0, 2).map((c, k) => (
                  <div className={`ab__cap ab__cap--${k ? "r" : "l"}`} key={k}>
                    <p className="ab__tag js-a">{c.tag}</p>
                    <h3 className="ab__cap-title js-slice js-fit">{c.title}</h3>
                    <ul className="ab__list">
                      {c.items.map((it) => (
                        <li className="js-a" key={it}>
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

              {key === "episodes" && (
                <>
                  {facts.length > 0 && (
                    <dl className="ab__facts">
                      {facts.map((f) => (
                        <div className="js-a" key={f.label}>
                          <dt>{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {timeline.length > 0 && (
                    <ol className="ab__eps">
                      {timeline.map((t, i) => (
                        <li className="js-a" key={i}>
                          <span className="ab__ep-n">
                            EP {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="ab__ep-t">{t.title}</span>
                          <span className="ab__ep-w">{t.when}</span>
                          {t.text && <p className="ab__ep-x">{t.text}</p>}
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}

              {key === "contact" && (
                <>
                  <div className="ab__where ab__where--l">
                    <h2 className="ab__big js-slice js-fit">
                      {place?.code || "Hello"}
                    </h2>
                    <h3 className="ab__where-name js-a">
                      {place?.name || a.hello}
                    </h3>
                    {place?.text && (
                      <p className="ab__where-text js-a">{place.text}</p>
                    )}
                    <dl className="ab__data js-a">
                      {place?.lat && (
                        <div>
                          <dt>LAT</dt>
                          <dd>{place.lat}</dd>
                        </div>
                      )}
                      {place?.lon && (
                        <div>
                          <dt>LON</dt>
                          <dd>{place.lon}</dd>
                        </div>
                      )}
                      <div>
                        <dt>ZONE</dt>
                        <dd className="js-zone" />
                      </div>
                      <div>
                        <dt>LOCAL</dt>
                        <dd className="js-clock ab__hl">--:--:--</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="ab__where ab__where--r">
                    <h2 className="ab__big js-slice js-fit">
                      {a.ctaTitle || "Let's talk"}
                    </h2>
                    <p className="ab__where-text js-a">
                      {a.ctaText ||
                        "Got a project, a role or an idea? My inbox is open."}
                    </p>
                    <div className="ab__ctas js-a">
                      <a
                        className="ab__btn ab__btn--main"
                        href="#contact"
                        onClick={(e) => go(e, "#contact")}
                      >
                        Contact me
                      </a>
                      <a
                        className="ab__btn"
                        href="#program"
                        onClick={(e) => go(e, "#program")}
                      >
                        See my work
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="ab__meter" aria-hidden="true">
          <b>
            <span className="js-pct">000</span>%
          </b>
          <small>
            NEXT // <em className="js-next" />
          </small>
        </div>
      </div>
    </section>
  );
}
