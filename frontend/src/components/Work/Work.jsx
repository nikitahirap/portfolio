import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { site } from "../../config/site";
import { useLenisInstance } from "../../hooks/useLenis";
import MediaGL from "./MediaGL";
import "./Work.css";

const projects = site.projects || [];
const N = projects.length;
const pad = (n) => String(n).padStart(2, "0");
const at = (i) => projects[((i % N) + N) % N];

// each project can set its own `accent` in site.js, otherwise these are used
const PALETTE = [
  "#e75480",
  "#b03fd1",
  "#ff5c8a",
  "#8a4fff",
  "#d83f8e",
  "#ff7a9c",
];
const accentOf = (i) => at(i).accent || PALETTE[i % PALETTE.length];
const hexToRgb = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

const MAX_PARTS = 700;
const SNAP_DELAY = 160; // ms of no scrolling before snapping

/* ------------------------------------------------------------------
   3D letter roll: old letters flip away, new letters flip in
------------------------------------------------------------------- */
function swapText(el, text, dir, { stagger = 0.022, delay = 0.12 } = {}) {
  if (!el) return;
  el.setAttribute("aria-label", text);
  const old = [...el.children];
  const line = document.createElement("span");
  line.className = "sw";
  line.setAttribute("aria-hidden", "true");
  [...text].forEach((ch) => {
    const c = document.createElement("span");
    c.className = "sw__c";
    c.textContent = ch === " " ? "\u00a0" : ch;
    line.appendChild(c);
  });
  el.appendChild(line);

  old.forEach((o) => {
    gsap.killTweensOf(o.children);
    gsap.to(o.children, {
      yPercent: -dir * 110,
      rotateX: dir * 90,
      opacity: 0,
      duration: 0.5,
      ease: "power3.in",
      stagger: stagger * 0.6,
      onComplete: () => o.remove(),
    });
  });

  gsap.fromTo(
    line.children,
    { yPercent: dir * 110, rotateX: -dir * 90, opacity: 0 },
    {
      yPercent: 0,
      rotateX: 0,
      opacity: 1,
      duration: 0.95,
      delay,
      ease: "expo.out",
      stagger,
    },
  );
}

/* Giant outlined word behind everything — slides sideways */
function swapGhost(el, text, dir) {
  if (!el) return;
  const old = [...el.children];
  const line = document.createElement("span");
  line.className = "ghost__line";
  line.textContent = text;
  el.appendChild(line);

  old.forEach((o) => {
    gsap.killTweensOf(o);
    gsap.to(o, {
      xPercent: -dir * 35,
      skewX: dir * 12,
      opacity: 0,
      duration: 0.7,
      ease: "power3.in",
      onComplete: () => o.remove(),
    });
  });
  gsap.fromTo(
    line,
    { xPercent: dir * 35, skewX: -dir * 12, opacity: 0 },
    {
      xPercent: 0,
      skewX: 0,
      opacity: 1,
      duration: 1.3,
      delay: 0.25,
      ease: "expo.out",
    },
  );
}

function setChip(el, text, dir, opts) {
  if (!el) return;
  el.classList.toggle("is-empty", !text);
  swapText(el, text || "", dir, opts);
}

function Icon({ p }) {
  if (p.icon?.src) return <img src={p.icon.src} alt="" draggable="false" />;
  const t = p.icon?.text ?? p.title.slice(0, 1);
  return (
    <span className={`tile__txt ${t.length > 1 ? "is-long" : ""}`}>{t}</span>
  );
}

function Tile({ p, className = "" }) {
  return (
    <div className={`tile ${className}`}>
      <div className="tile__bezel">
        <div className="tile__screen">
          <Icon p={p} />
        </div>
      </div>
    </div>
  );
}

/* plain-DOM version of <Icon/> for imperative swaps */
function iconNode(p) {
  if (p.icon?.src) {
    const img = document.createElement("img");
    img.src = p.icon.src;
    img.alt = "";
    img.draggable = false;
    return img;
  }
  const t = p.icon?.text ?? p.title.slice(0, 1);
  const s = document.createElement("span");
  s.className = `tile__txt ${t.length > 1 ? "is-long" : ""}`;
  s.textContent = t;
  return s;
}

/* Corner slots: which neighbour project each shows + parallax depth */
const CORNERS = [
  { key: "tl", kind: "card", offset: 1, depth: 1.4 },
  { key: "bl", kind: "card", offset: -1, depth: 1.1 },
  { key: "tr", kind: "tile", offset: 1, depth: 0.9 },
  { key: "br", kind: "tile", offset: 2, depth: 1.3 },
];

export default function Work() {
  if (!N) return null;
  return <WorkReel />;
}

function WorkReel() {
  const root = useRef(null);
  const glCanvas = useRef(null);
  const dust = useRef(null);
  const state = useRef({
    index: -1,
    velocity: 0,
    rgb: hexToRgb(accentOf(0)),
    tls: [],
    dragging: false,
    gl: null,
  });

  // keep the latest Lenis instance in a ref so effects never hold a stale/null one
  const lenis = useLenisInstance();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const scrollPos = () =>
    lenisRef.current ? lenisRef.current.scroll : window.scrollY;
  const scrollTo = (y, smooth = true) => {
    const l = lenisRef.current;
    if (l) {
      if (smooth)
        l.scrollTo(y, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3) });
      else l.scrollTo(y, { immediate: true });
    } else {
      window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
    }
  };

  // where the reel really is on the page, measured live (never cached)
  const measure = () => {
    const el = root.current;
    const r = el.getBoundingClientRect();
    const len = Math.max(1, el.offsetHeight - window.innerHeight);
    return {
      top: r.top + window.scrollY, // page Y where the stage starts sticking
      len, // scroll distance the reel lasts
      progress: gsap.utils.clamp(0, 1, -r.top / len),
      inside: r.top <= 1 && r.bottom >= window.innerHeight - 1,
    };
  };

  /* ---------- go to project i (the big transition) ---------- */
  const goTo = (i, dir) => {
    const s = state.current;
    const el = root.current;
    if (!el || i === s.index) return;
    const first = s.index === -1;
    s.index = i;
    const p = at(i);
    const accent = accentOf(i);
    s.rgb = hexToRgb(accent);
    const q = (sel) => el.querySelector(sel);
    const stage = q(".work__stage");

    // kill whatever transition is still running
    s.tls.forEach((t) => t.kill());
    s.tls = [];
    const track = (t) => {
      s.tls.push(t);
      return t;
    };

    // 1. accent colour washes through the whole page
    gsap.to(stage, {
      "--accent": accent,
      duration: first ? 0 : 0.9,
      ease: "power2.out",
      overwrite: true,
    });

    // 2. text: 3D letter roll
    const titleEl = q(".js-title");
    titleEl.classList.toggle("is-long", p.title.length > 14);
    swapText(q(".js-num-a"), pad(i + 1), dir, { stagger: 0.05, delay: 0.05 });
    swapText(titleEl, p.title, dir);
    setChip(q(".js-client"), p.client, dir, { stagger: 0.012, delay: 0.25 });
    setChip(q(".js-year"), p.year ? String(p.year) : "", dir, {
      stagger: 0.03,
      delay: 0.3,
    });
    swapGhost(q(".js-ghost"), p.title, dir);
    const view = q(".js-view");
    view.href = p.href || "#";
    view.setAttribute("aria-label", `View project: ${p.title}`);
    q(".js-now").textContent = `${pad(i + 1)} — ${p.title}`;

    // 3. rail
    el.querySelectorAll(".rail__item").forEach((b, k) => {
      b.classList.toggle("is-active", k === i);
      if (k === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });

    // 4. image card: shader glitch + punch + shutter wipe
    if (s.gl?.ok) s.gl.show(i, dir);
    else q(".work__fallback").src = p.image;

    if (!first) {
      s.burst?.();

      const punch = q(".work__media-punch");
      track(
        gsap
          .timeline()
          .to(punch, {
            scale: 0.9,
            rotateZ: dir * -4,
            xPercent: dir * -3,
            duration: 0.35,
            ease: "power3.in",
          })
          .to(punch, {
            scale: 1,
            rotateZ: 0,
            xPercent: 0,
            duration: 1.1,
            ease: "elastic.out(1, 0.6)",
          }),
      );

      const wipe = q(".work__wipe");
      track(
        gsap
          .timeline()
          .set(wipe, {
            clipPath: dir > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
            opacity: 1,
          })
          .to(wipe, {
            clipPath: "inset(0 0% 0 0%)",
            duration: 0.3,
            ease: "power3.in",
          })
          .to(wipe, {
            clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)",
            duration: 0.55,
            ease: "power3.out",
          })
          .set(wipe, { opacity: 0 }),
      );

      track(
        gsap.fromTo(
          q(".work__flash"),
          { xPercent: dir > 0 ? -100 : 100, opacity: 1 },
          {
            xPercent: dir > 0 ? 100 : -100,
            opacity: 0,
            duration: 0.9,
            ease: "expo.inOut",
          },
        ),
      );
    }

    // 5. glass tile: 3D spin to the new icon
    const tile = q(".js-tile");
    track(
      gsap
        .timeline()
        .to(tile, {
          rotateY: dir * 90,
          scale: 0.8,
          duration: first ? 0 : 0.3,
          ease: "power2.in",
        })
        .add(() =>
          tile.querySelector(".tile__screen").replaceChildren(iconNode(p)),
        )
        .fromTo(
          tile,
          { rotateY: -dir * 90 },
          { rotateY: 0, scale: 1, duration: 1.1, ease: "elastic.out(1, 0.55)" },
        ),
    );

    // 6. corner pieces fly out to the edge and back in with the neighbours
    CORNERS.forEach((c, n) => {
      const cEl = q(`.js-corner-${c.key}`);
      const np = at(i + c.offset);
      const sx = c.key[1] === "l" ? -1 : 1;
      const sy = c.key[0] === "t" ? -1 : 1;
      track(
        gsap
          .timeline({ delay: first ? 0 : n * 0.04 })
          .to(cEl, {
            x: sx * 120,
            y: sy * 120,
            rotate: sx * dir * 25,
            scale: 0.6,
            autoAlpha: 0,
            duration: first ? 0 : 0.4,
            ease: "power3.in",
          })
          .add(() => {
            if (c.kind === "card") cEl.querySelector("img").src = np.image;
            else
              cEl.querySelector(".tile__screen").replaceChildren(iconNode(np));
          })
          .fromTo(
            cEl,
            { x: sx * 160, y: sy * 160, rotate: -sx * dir * 25 },
            {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 1.2,
              ease: "expo.out",
            },
          ),
      );
    });
  };

  /* ---------- WebGL card + particles + HUD + velocity skew loop ---------- */
  useEffect(() => {
    const s = state.current;
    const el = root.current;

    const gl = new MediaGL(
      glCanvas.current,
      projects.map((p) => p.image),
    );
    s.gl = gl;
    if (!gl.ok) el.classList.add("no-gl");

    // goTo() already ran before gl existed — show the current project now
    const cur = Math.max(0, s.index);
    if (gl.ok) gl.show(cur, 1);
    else el.querySelector(".work__fallback").src = at(cur).image;

    const cvs = dust.current;
    const ctx = cvs.getContext("2d");
    const parts = [];
    let W = 0;
    let H = 0;

    s.burst = () => {
      const cx = W * gsap.utils.random(0.42, 0.62);
      const cy = H * gsap.utils.random(0.3, 0.6);
      for (let i = 0; i < 220; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.pow(Math.random(), 0.55) * W * 0.12;
        parts.push({
          x: cx + Math.cos(a) * d * 1.7,
          y: cy + Math.sin(a) * d,
          vx: Math.cos(a) * gsap.utils.random(0.2, 1.1),
          vy: Math.sin(a) * gsap.utils.random(0.1, 0.6) + 0.15,
          life: 0,
          max: gsap.utils.random(55, 120),
          s: Math.random() < 0.75 ? 2 : 4,
        });
      }
      if (parts.length > MAX_PARTS) parts.splice(0, parts.length - MAX_PARTS);
    };

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cvs.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cvs.width = Math.round(W * dpr);
      cvs.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gl.resize();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.querySelector(".work__stage"));

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);

    const fpsEl = el.querySelector(".js-fps");
    const timeEl = el.querySelector(".js-time");
    const skew = gsap.quickTo(el.querySelector(".work__info-par"), "skewY", {
      duration: 0.5,
      ease: "power3.out",
    });
    let frames = 0;
    let last = performance.now();

    const tick = (time) => {
      if (!visible) return;
      s.velocity *= 0.92;
      if (gl.ok) gl.render(time, s.velocity);
      skew(s.velocity * -4);

      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        const k = p.life / p.max;
        if (k >= 1) {
          parts.splice(i, 1);
          continue;
        }
        const alpha = (1 - k) * (k < 0.12 ? k / 0.12 : 1) * 0.85;
        ctx.fillStyle = `rgba(${s.rgb},${alpha})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
      }

      frames++;
      const now = performance.now();
      if (now - last > 500) {
        if (fpsEl)
          fpsEl.textContent = Math.round((frames * 1000) / (now - last));
        if (timeEl) timeEl.textContent = new Date().toLocaleTimeString("en-GB");
        frames = 0;
        last = now;
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      gl.destroy();
      s.gl = null;
      s.burst = null;
      el.classList.remove("no-gl");
    };
  }, []);

  /* ---------- scroll drives the reel ----------
     Progress comes from the section's REAL position on screen (same thing
     the sticky stage uses), so 01 always shows when the reel reaches the top,
     even if sections above change height after the page loads.            */
  useGSAP(
    () => {
      const s = state.current;
      const el = root.current;
      s.index = -1;
      el.querySelectorAll(
        ".js-num-a, .js-title, .js-client, .js-year, .js-ghost",
      ).forEach((n) => (n.innerHTML = ""));

      const progEl = el.querySelector(".js-prog");
      const fillEl = el.querySelector(".rail__fill");
      let snapTimer;
      let lastY = window.scrollY;
      let lastT = performance.now();

      const update = () => {
        const m = measure();
        const i = Math.round(m.progress * (N - 1));
        if (i !== s.index) goTo(i, s.index === -1 || i > s.index ? 1 : -1);

        const now = performance.now();
        const y = window.scrollY;
        const v = ((y - lastY) / Math.max(1, now - lastT)) * 1000; // px/s
        s.velocity = gsap.utils.clamp(-1, 1, v / 2500);
        lastY = y;
        lastT = now;

        if (progEl) progEl.textContent = `${Math.round(m.progress * 100)}%`;
        gsap.set(fillEl, { scaleY: m.progress });
        return m;
      };

      const snap = () => {
        if (N < 2 || s.dragging) return;
        const m = measure();
        if (!m.inside) return; // never snap while entering/leaving the section
        const target =
          m.top + (Math.round(m.progress * (N - 1)) / (N - 1)) * m.len;
        if (Math.abs(target - window.scrollY) < 2) return;
        scrollTo(target, true);
      };

      s.requestSnap = () => {
        clearTimeout(snapTimer);
        snapTimer = setTimeout(snap, SNAP_DELAY);
      };

      const onScroll = () => {
        update();
        s.requestSnap();
      };

      update(); // pick the right project for wherever the page is right now
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", update);

      // re-measure every ScrollTrigger on the page once images/fonts are in
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      document.fonts?.ready.then(refresh);

      // entrance: pieces fade in when the section arrives
      gsap.from(".js-in", {
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });

      return () => {
        clearTimeout(snapTimer);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", update);
        window.removeEventListener("load", refresh);
        s.tls.forEach((t) => t.kill());
        s.tls = [];
        s.requestSnap = null;
      };
    },
    { scope: root },
  );

  /* ---------- mouse: parallax tilt, magnetic button, drag to scroll ---------- */
  useEffect(() => {
    const s = state.current;
    const el = root.current;
    const stage = el.querySelector(".work__stage");
    const fine = window.matchMedia("(pointer: fine)").matches;

    const qt = (target, prop, d = 0.8) =>
      gsap.quickTo(target, prop, { duration: d, ease: "power3.out" });

    const mediaTilt = el.querySelector(".work__media-tilt");
    const tilePar = el.querySelector(".work__tile-par");
    const infoPar = el.querySelector(".work__info-par");
    gsap.set(mediaTilt, { rotationY: 9, rotationX: 2 });

    const tiltX = qt(mediaTilt, "rotationX");
    const tiltY = qt(mediaTilt, "rotationY");
    const tileX = qt(tilePar, "rotationX");
    const tileY = qt(tilePar, "rotationY");
    const ghostX = qt(el.querySelector(".work__ghost-par"), "x", 1.4);
    const infoX = qt(infoPar, "x", 1.1);
    const infoY = qt(infoPar, "y", 1.1);
    const corners = CORNERS.map((c) => {
      const par = el.querySelector(`.js-corner-${c.key} .corner__par`);
      return { x: qt(par, "x", 1.2), y: qt(par, "y", 1.2), d: c.depth };
    });

    let drag = null;
    const onMove = (e) => {
      if (fine) {
        const r = stage.getBoundingClientRect();
        const nx = gsap.utils.clamp(
          -1,
          1,
          ((e.clientX - r.left) / r.width - 0.5) * 2,
        );
        const ny = gsap.utils.clamp(
          -1,
          1,
          ((e.clientY - r.top) / r.height - 0.5) * 2,
        );
        tiltY(9 + nx * 9);
        tiltX(2 - ny * 7);
        tileY(nx * 18);
        tileX(-ny * 14);
        ghostX(nx * -40);
        infoX(nx * 10);
        infoY(ny * 6);
        corners.forEach((c) => {
          c.x(nx * -24 * c.d);
          c.y(ny * -18 * c.d);
        });
      }
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag = { x: e.clientX, y: e.clientY };
        // keep the drag inside the reel so it can't throw you off the section
        const m = measure();
        const next = gsap.utils.clamp(
          m.top,
          m.top + m.len,
          scrollPos() - (dx + dy) * 2.4,
        );
        scrollTo(next, false);
      }
    };
    const onDown = (e) => {
      if (
        e.pointerType !== "mouse" ||
        e.button !== 0 ||
        e.target.closest("a,button")
      )
        return;
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY };
      s.dragging = true;
      stage.classList.add("is-dragging");
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      s.dragging = false;
      stage.classList.remove("is-dragging");
      s.requestSnap?.();
    };

    const btn = el.querySelector(".js-view");
    const bx = qt(btn, "x", 0.5);
    const by = qt(btn, "y", 0.5);
    const onBtn = (e) => {
      if (!fine) return;
      const r = btn.getBoundingClientRect();
      bx((e.clientX - (r.left + r.width / 2)) * 0.35);
      by((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const offBtn = () =>
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.9,
        ease: "elastic.out(1, 0.4)",
        overwrite: true,
      });

    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", onUp);
    btn.addEventListener("pointermove", onBtn);
    btn.addEventListener("pointerleave", offBtn);
    return () => {
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onUp);
      btn.removeEventListener("pointermove", onBtn);
      btn.removeEventListener("pointerleave", offBtn);
    };
  }, []);

  /* ---------- rail click: jump to a project ---------- */
  const jump = (i) => {
    const m = measure();
    scrollTo(m.top + (N > 1 ? (i / (N - 1)) * m.len : 0), true);
  };

  return (
    <section
      className="work"
      id="program"
      ref={root}
      style={{ height: `${100 + Math.max(0, N - 1) * 75}svh` }}
    >
      <div className="work__stage">
        <div className="work__ghost-par" aria-hidden="true">
          <div className="work__ghost js-ghost" />
        </div>

        <canvas className="work__dust" ref={dust} aria-hidden="true" />
        <div className="work__flash" aria-hidden="true" />

        <div className="work__hud js-in" aria-hidden="true">
          <span>
            LT : <b className="js-time">--:--:--</b>
          </span>
          <span>
            FPS : <b className="js-fps">60</b>
          </span>
          <span>
            REEL : <b className="js-prog">0%</b>
          </span>
          <span>
            WORK : <b>{pad(N)}</b>
          </span>
        </div>

        {CORNERS.map((c) => (
          <div
            key={c.key}
            className={`corner corner--${c.key} js-corner-${c.key}`}
            aria-hidden="true"
          >
            <div className="corner__rot">
              <div className="corner__par">
                <div className="corner__float">
                  {c.kind === "card" ? (
                    <div className="corner__card">
                      <img alt="" draggable="false" />
                    </div>
                  ) : (
                    <Tile p={projects[0]} className="tile--sm" />
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="work__media js-in">
          <div className="work__media-tilt">
            <div className="work__media-punch">
              <canvas ref={glCanvas} />
              <img className="work__fallback" alt="" draggable="false" />
              <div className="work__wipe" />
            </div>
          </div>
        </div>

        <div className="work__info js-in">
          <div className="work__info-par">
            <p className="work__num">
              <span>N°</span>
              <span className="work__num-a js-num-a" />
              <span className="work__num-b">/ {pad(N)}</span>
            </p>
            <h2 className="work__title js-title" />
            <div className="work__chips">
              <span className="chip js-client" />
              <span className="chip js-year" />
            </div>
            <a className="work__view js-view" href="#">
              <span>View project</span>
              <i aria-hidden="true">↗</i>
            </a>
          </div>
        </div>

        <div className="work__tile js-in" aria-hidden="true">
          <div className="work__tile-par">
            <div className="work__tile-float">
              <div className="js-tile">
                <Tile p={projects[0]} />
              </div>
            </div>
          </div>
        </div>

        <nav className="rail js-in" aria-label="Projects">
          <div className="rail__track">
            <div className="rail__fill" />
          </div>
          {projects.map((p, i) => (
            <button
              key={p.title + i}
              type="button"
              className="rail__item"
              onClick={() => jump(i)}
              aria-label={`Go to ${p.title}`}
            >
              <span className="rail__num">{pad(i + 1)}</span>
              <span className="rail__name">{p.title}</span>
            </button>
          ))}
        </nav>

        <div className="work__toast js-in" aria-live="polite">
          <i />
          <div>
            <strong>Now showing</strong>
            <span className="js-now" />
          </div>
        </div>

        <p className="work__hint js-in">Scroll or drag to browse</p>
      </div>
    </section>
  );
}
