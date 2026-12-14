import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/gsap";
import { site } from "../../config/site";
import ArcTitle from "./ArcTitle";
import RetroTV from "./RetroTV";
import { Rings, Sparkles } from "./Decor";
import "./Hero.css";

/**
 * HERO
 *  play=false  -> everything hidden (loader is on top)
 *  play=true   -> power-on dot -> line -> ring iris -> TV -> title pop -> UI
 *  after intro -> idle loops, mouse parallax, scroll zoom into the TV (pinned)
 */
export default function Hero({ play = false, onIntroDone }) {
  const root = useRef(null);
  const introRef = useRef(null);
  const doneRef = useRef(onIntroDone);
  doneRef.current = onIntroDone;
  const [tvOn, setTvOn] = useState(false);

  /* smooth-scroll to the About section */
  const goToAbout = () => {
    const about = document.getElementById("about");
    if (!about) return;
    const top = about.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  useGSAP(
    (context, contextSafe) => {
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedMotion();

      /* ---------------- initial (hidden) state ---------------- */
      gsap.set(q(".js-spark"), {
        xPercent: -50,
        yPercent: -50,
        autoAlpha: 0,
        scale: 0,
      });
      gsap.set(q(".js-poweron"), { autoAlpha: 1 });
      gsap.set(q(".js-dot"), { autoAlpha: 0, scale: 0 });
      gsap.set(q(".js-line"), { autoAlpha: 0, scaleX: 0 });
      gsap.set(q(".js-ring"), { scale: 0 });
      gsap.set(q(".js-tv-intro"), { autoAlpha: 0, scale: 0.12, yPercent: 35 });
      gsap.set(q(".arc-char__in"), { autoAlpha: 0, yPercent: 90, scale: 0.2 });
      gsap.set(q(".js-present, .js-cta, .js-foot"), { autoAlpha: 0, y: 18 });
      gsap.set(q(".js-action"), { autoAlpha: 0, y: 24 });

      /* ---------------- idle loops + parallax ---------------- */
      const startIdle = contextSafe(() => {
        if (reduce) return;
        q(".js-ring").forEach((ring, i) => {
          gsap.to(ring, {
            scale: 1.02,
            duration: 2.6 + i * 0.35,
            delay: i * 0.25,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          });
        });
        q(".js-spark").forEach((s) => {
          gsap.to(s, {
            scale: "random(0.45, 1.15)",
            rotation: "random(-25, 25)",
            opacity: "random(0.35, 1)",
            duration: "random(0.6, 1.5)",
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            repeatRefresh: true,
          });
        });
        gsap.to(q(".arc-char__in"), {
          yPercent: -5,
          duration: 1.1,
          ease: "sine.inOut",
          stagger: { each: 0.09, repeat: -1, yoyo: true },
        });

        // mouse parallax
        const ringMovers = q(".js-ring-par").map((el) => ({
          k: parseFloat(el.dataset.k),
          x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
        }));
        const title = q(".js-par-title")[0];
        const tx = gsap.quickTo(title, "x", {
          duration: 1,
          ease: "power3.out",
        });
        const ty = gsap.quickTo(title, "y", {
          duration: 1,
          ease: "power3.out",
        });
        const tv = q(".js-par-tv")[0];
        const vx = gsap.quickTo(tv, "rotationY", {
          duration: 1,
          ease: "power3.out",
        });
        const vy = gsap.quickTo(tv, "rotationX", {
          duration: 1,
          ease: "power3.out",
        });
        const sparks = q(".js-sparks")[0];
        const sx = gsap.quickTo(sparks, "x", {
          duration: 1.4,
          ease: "power3.out",
        });
        const sy = gsap.quickTo(sparks, "y", {
          duration: 1.4,
          ease: "power3.out",
        });

        const onMove = (e) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          ringMovers.forEach((m) => {
            m.x(nx * 26 * m.k);
            m.y(ny * 18 * m.k);
          });
          tx(nx * -22);
          ty(ny * -12);
          vx(nx * 10);
          vy(ny * -8);
          sx(nx * -40);
          sy(ny * -30);
        };
        window.addEventListener("pointermove", onMove);
        context.add(
          () => () => window.removeEventListener("pointermove", onMove),
        );
      });

      /* ---------------- scroll: zoom into the TV ---------------- */
      const buildScroll = contextSafe(() => {
        const tvWrap = q(".js-scroll-tv")[0];
        // screen box inside .tv = left 9.5% / top 8% / 81% x 64%  -> centre 50% / 40%
        const zoom = () =>
          Math.max(
            window.innerWidth / (tvWrap.offsetWidth * 0.81),
            window.innerHeight / (tvWrap.offsetHeight * 0.64),
          ) * 1.06;
        const dy = () =>
          root.current.offsetHeight / 2 -
          (tvWrap.offsetTop + tvWrap.offsetHeight * 0.4);

        gsap.set(tvWrap, { transformOrigin: "50% 40%" });
        gsap
          .timeline({
            defaults: { ease: "power2.in" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=140%",
              scrub: 1,
              pin: true,
              invalidateOnRefresh: true,
            },
          })
          .to(
            q(".js-scroll-title"),
            { yPercent: -170, scale: 0.85, autoAlpha: 0, duration: 0.55 },
            0,
          )
          .to(
            q(".js-present, .js-cta"),
            { autoAlpha: 0, y: -40, duration: 0.25 },
            0,
          )
          .to(q(".js-action"), { autoAlpha: 0, y: 30, duration: 0.2 }, 0)
          .to(q(".js-foot"), { autoAlpha: 0, duration: 0.2 }, 0)
          .to(tvWrap, { y: dy, scale: zoom, duration: 1 }, 0)
          .to(q(".js-scroll-rings"), { scale: 2.4, duration: 1 }, 0)
          .to(
            q(".js-scroll-sparks"),
            { scale: 1.8, autoAlpha: 0, duration: 0.7 },
            0,
          )
          .to(
            q(".js-blackout"),
            { autoAlpha: 1, duration: 0.18, ease: "none" },
            0.82,
          );
      });

      /* ---------------- intro timeline ---------------- */
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          startIdle();
          buildScroll();
          doneRef.current?.();
        },
      });

      tl
        // CRT power-on: dot -> horizontal line
        .to(
          q(".js-dot"),
          { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(3)" },
          0.15,
        )
        .to(
          q(".js-line"),
          { autoAlpha: 1, scaleX: 1, duration: 0.5, ease: "expo.out" },
          "+=0.12",
        )
        .to(q(".js-dot"), { scaleY: 0.4, autoAlpha: 0, duration: 0.3 }, "<")
        .to(
          q(".js-line"),
          { scaleY: 0, autoAlpha: 0, duration: 0.3, ease: "power3.in" },
          "+=0.15",
        )
        // ring iris (inner first, outer lags -> dark gaps like the cartoon intro)
        .addLabel("iris", "-=0.05")
        .to(
          q(".js-ring"),
          {
            scale: 1,
            duration: 1.5,
            ease: "expo.out",
            stagger: { each: 0.1, from: "end" },
          },
          "iris",
        )
        .to(
          q(".js-poweron"),
          { autoAlpha: 0, duration: 0.7, ease: "power1.inOut" },
          "iris+=0.45",
        )
        .to(
          q(".js-tv-intro"),
          {
            autoAlpha: 1,
            scale: 1,
            yPercent: 0,
            duration: 1.4,
            ease: "expo.out",
          },
          "iris+=0.05",
        )
        .add(() => setTvOn(true), "iris+=0.55")
        // title pops letter by letter
        .to(
          q(".arc-char__in"),
          {
            autoAlpha: 1,
            yPercent: 0,
            scale: 1,
            duration: 0.75,
            ease: "back.out(2.4)",
            stagger: { each: 0.045, from: "center" },
          },
          "iris+=0.7",
        )
        .to(
          q(".js-present"),
          { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
          "-=0.45",
        )
        .to(
          q(".js-cta"),
          { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
          "-=0.35",
        )
        .to(
          q(".js-action"),
          { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(2)" },
          "<0.1",
        )
        .to(
          q(".js-spark"),
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.6,
            ease: "back.out(3)",
            stagger: 0.05,
          },
          "<",
        )
        .to(
          q(".js-foot"),
          { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 },
          "<",
        );

      if (reduce) tl.timeScale(3);
      introRef.current = tl;
    },
    { scope: root },
  );

  useEffect(() => {
    if (play) introRef.current?.play();
  }, [play]);

  return (
    <section className="hero" id="home" ref={root}>
      <div className="hero__rings js-scroll-rings">
        <Rings />
      </div>

      {/* dark CRT layer with the power-on dot + line (sits behind the rings) */}
      <div className="hero__poweron js-poweron" aria-hidden="true">
        <span className="hero__dot js-dot" />
        <span className="hero__line js-line" />
      </div>

      <div className="hero__sparks js-scroll-sparks">
        <Sparkles />
      </div>

      <div className="hero__title js-scroll-title">
        <div className="js-par-title">
          <ArcTitle text={site.name} />
        </div>
      </div>

      <p className="hero__present js-present">{site.presentText}</p>

      <div className="hero__tv js-scroll-tv">
        <div className="hero__tv-intro js-tv-intro">
          <div className="hero__tv-par js-par-tv">
            <RetroTV
              slides={site.screens}
              on={tvOn}
              duration={site.slideDuration}
            />
          </div>
        </div>
      </div>

      {/* "Scroll to About Me" — click to scroll down */}
      <button
        type="button"
        className="hero__cta hero__cta--btn js-cta"
        onClick={goToAbout}
      >
        {site.ctaText}
      </button>

      {/* Resume download — bottom-right key */}
      <a
        className="hero-resume js-action"
        href={site.resumeUrl ?? "/resume.pdf"}
        download={site.resumeFileName ?? "Nikita-Hirap-Resume.pdf"}
      >
        Resume <span aria-hidden="true">⤓</span>
      </a>

      <div className="hero__foot">
        <span className="js-foot">{site.version}</span>
        <span className="js-foot">{site.year}</span>
      </div>

      <div className="hero__blackout js-blackout" aria-hidden="true" />
    </section>
  );
}
