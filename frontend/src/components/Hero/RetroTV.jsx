import { useRef } from "react";
import { gsap, useGSAP, drawNoise } from "../../lib/gsap";
import { useSound, SOUND_UNLOCK_EVENT } from "../../hooks/useSound";
import NewsCast from "./NewsCast";

const CHAR_DELAY = 0.045;
// news slide: typing speed of the host's captions + pause after each one
const NEWS_CHAR = 0.04;
const NEWS_HOLD = 1.1;
const NEWS_SPEECH = 0.075; // rough seconds per character when she speaks

function slideTime(slide, base) {
  if (slide.duration) return slide.duration;
  if (slide.type === "text") {
    const chars = slide.lines.join("").length;
    return Math.max(base, chars * CHAR_DELAY + 1.4);
  }
  if (slide.type === "news") {
    const caps = slide.captions || [];
    const chars = caps.join("").length;
    // long enough for the spoken version (speech is slower than typing)
    return Math.max(base, chars * NEWS_SPEECH + caps.length * NEWS_HOLD + 1.5);
  }
  return base;
}

/**
 * Old CRT television. Screens (image / video / typed text / news) loop with a
 * channel-switch glitch. `on` = power the screen on and start the loop.
 */
export default function RetroTV({ slides = [], on = false, duration = 2.6 }) {
  const root = useRef(null);
  const { blip, say, stopSay } = useSound();
  const blipRef = useRef(blip);
  blipRef.current = blip;
  const sayRef = useRef(say);
  sayRef.current = say;
  const stopSayRef = useRef(stopSay);
  stopSayRef.current = stopSay;

  useGSAP(
    (context, contextSafe) => {
      const q = gsap.utils.selector(root);
      const els = q(".js-slide");
      const offLayer = q(".js-off")[0];
      const pline = q(".js-pline")[0];
      const staticLayer = q(".js-static")[0];
      const roll = q(".js-roll")[0];

      gsap.set(els, { autoAlpha: 0 });
      gsap.set(staticLayer, { autoAlpha: 0 });

      /* ---------- TV static canvas ---------- */
      const canvas = staticLayer;
      const ctx = canvas.getContext("2d");
      let frame = 0;
      const drawStatic = () => {
        if (++frame % 2) return;
        if (gsap.getProperty(staticLayer, "opacity") > 0.01)
          drawNoise(ctx, canvas.width, canvas.height);
      };
      gsap.ticker.add(drawStatic);

      if (!on) {
        gsap.set(offLayer, { autoAlpha: 1 });
        gsap.set(pline, { autoAlpha: 0 });
        return () => gsap.ticker.remove(drawStatic);
      }

      let index = 0;
      const newsTimelines = new WeakMap();

      // news slide: she speaks each caption (voice + typed subtitle).
      // Mouth moves while she talks. If sound is on, the next line waits for her to finish.
      const playNews = (el, slide) => {
        const caps = el.querySelectorAll(".js-cap");
        if (!caps.length) return;
        gsap.set(caps, { autoAlpha: 0 });
        const tl = gsap.timeline({ delay: 0.3 });
        caps.forEach((cap, i) => {
          const chars = cap.querySelectorAll(".js-nch");
          const text = (slide?.speech?.[i] || cap.textContent).replace(
            /\u00a0/g,
            " ",
          );
          let speaking = false;
          let waiting = false;
          tl.set(cap, { autoAlpha: 1 })
            .call(() => {
              el.classList.add("is-talking");
              speaking = sayRef.current?.(
                text,
                () => {
                  speaking = false;
                  el.classList.remove("is-talking");
                  if (waiting) {
                    waiting = false;
                    tl.resume();
                  }
                },
                slide?.voice,
              );
            })
            .fromTo(
              chars,
              { autoAlpha: 0 },
              {
                autoAlpha: 1,
                duration: 0.01,
                stagger: NEWS_CHAR,
                ease: "none",
              },
            )
            .call(() => {
              if (speaking) {
                waiting = true;
                tl.pause();
              } else {
                el.classList.remove("is-talking");
              }
            })
            .to({}, { duration: NEWS_HOLD });
          if (i < caps.length - 1) tl.set(cap, { autoAlpha: 0 });
        });
        newsTimelines.set(el, tl);
      };

      const show = contextSafe((el) => {
        gsap.set(el, { autoAlpha: 1, x: 0, skewX: 0 });
        const video = el.querySelector("video");
        if (video) {
          video.currentTime = 0;
          video.play().catch(() => {});
        }
        const chars = el.querySelectorAll(".js-ch");
        if (chars.length) {
          gsap.fromTo(
            chars,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: 0.01,
              stagger: CHAR_DELAY,
              ease: "none",
              delay: 0.15,
            },
          );
        }
        playNews(el, slides[els.indexOf(el)]);
      });

      const hide = (el) => {
        gsap.set(el, { autoAlpha: 0, x: 0, skewX: 0, filter: "none" });
        el.querySelector("video")?.pause();
        if (newsTimelines.has(el)) {
          newsTimelines.get(el).kill();
          newsTimelines.delete(el);
          stopSayRef.current?.();
        }
        el.classList.remove("is-talking");
      };

      const switchTo = contextSafe((next) => {
        const cur = els[index];
        const nxt = els[next];
        index = next;
        gsap
          .timeline()
          .to(staticLayer, { autoAlpha: 0.85, duration: 0.06, ease: "none" })
          .to(
            cur,
            {
              x: "random(-14, 14)",
              skewX: "random(-25, 25)",
              duration: 0.04,
              repeat: 3,
              repeatRefresh: true,
              ease: "steps(1)",
            },
            0,
          )
          .add(() => {
            hide(cur);
            show(nxt);
            blipRef.current?.();
          })
          .fromTo(
            nxt,
            { filter: "hue-rotate(120deg) saturate(3) contrast(1.4)", x: 10 },
            {
              filter: "hue-rotate(0deg) saturate(1) contrast(1)",
              x: 0,
              duration: 0.28,
              ease: "steps(5)",
            },
          )
          .to(
            staticLayer,
            { autoAlpha: 0, duration: 0.3, ease: "power1.in" },
            "<",
          )
          .fromTo(
            roll,
            { yPercent: -120, autoAlpha: 1 },
            { yPercent: 520, duration: 0.7, ease: "none" },
            "<",
          );
      });

      const loop = contextSafe(() => {
        if (els.length < 2) return;
        const next = (index + 1) % els.length;
        switchTo(next);
        gsap.delayedCall(slideTime(slides[next], duration), loop);
      });

      /* ---------- first click/tap unlocked sound -> intro starts again, now with voice ---------- */
      const onUnlock = contextSafe(() => {
        const el = els[index];
        if (!newsTimelines.has(el)) return;
        newsTimelines.get(el).kill();
        newsTimelines.delete(el);
        el.classList.remove("is-talking");
        playNews(el, slides[index]);
      });
      window.addEventListener(SOUND_UNLOCK_EVENT, onUnlock);

      /* ---------- power on: dot -> line -> picture ---------- */
      gsap
        .timeline()
        .set(offLayer, { autoAlpha: 1 })
        .fromTo(
          pline,
          { autoAlpha: 1, scaleX: 0, scaleY: 0.012 },
          { scaleX: 1, duration: 0.22, ease: "expo.out" },
        )
        .add(() => show(els[0]))
        .to(pline, {
          scaleY: 1,
          autoAlpha: 0,
          duration: 0.3,
          ease: "power2.in",
        })
        .to(offLayer, { autoAlpha: 0, duration: 0.25 }, "<")
        .fromTo(
          staticLayer,
          { autoAlpha: 0.6 },
          { autoAlpha: 0, duration: 0.5 },
          "<",
        )
        .add(() => {
          if (els.length > 1)
            gsap.delayedCall(slideTime(slides[0], duration), loop);
        });

      return () => {
        gsap.ticker.remove(drawStatic);
        window.removeEventListener(SOUND_UNLOCK_EVENT, onUnlock);
        stopSayRef.current?.();
      };
    },
    { scope: root, dependencies: [on], revertOnUpdate: true },
  );

  return (
    <div className="tv" ref={root}>
      <div className="tv__bezel" />
      <div className="tv__screen">
        <div className="tv__slides">
          {slides.map((s, i) => (
            <div className="tv__slide js-slide" key={i} data-type={s.type}>
              {s.type === "image" && (
                <img
                  src={s.src}
                  alt={s.alt || ""}
                  style={{ objectFit: s.fit || "cover" }}
                  draggable="false"
                />
              )}
              {s.type === "video" && (
                <video
                  src={s.src}
                  poster={s.poster}
                  muted
                  loop
                  playsInline
                  preload="auto"
                />
              )}
              {s.type === "news" && <NewsCast slide={s} />}
              {s.type === "text" && (
                <div
                  className="tv__text"
                  style={{ background: s.bg, color: s.color }}
                >
                  <div className="tv__chrome">
                    <span>{s.label || "NH.LAB"}</span>
                    <i />
                    <i />
                  </div>
                  <div className="tv__lines">
                    {s.lines.map((line, li) => (
                      <div className="tv__line" key={li}>
                        {[...line].map((c, ci) => (
                          <span className="js-ch" key={ci}>
                            {c === " " ? "\u00a0" : c}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <canvas className="tv__static js-static" width="120" height="90" />
        <div className="tv__roll js-roll" />
        <div className="tv__scan" />
        <div className="tv__off js-off" />
        <div className="tv__pline js-pline" />
        <div className="tv__glass" />
      </div>
      <div className="tv__panel">
        <span className="tv__grille" />
        <span className="tv__knobs">
          <i />
          <i />
        </span>
        <span className="tv__grille" />
      </div>
    </div>
  );
}
