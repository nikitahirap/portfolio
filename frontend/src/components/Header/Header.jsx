import { useRef, useState } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import { site } from "../../config/site";
import { useSound } from "../../hooks/useSound";
import { useLenisInstance } from "../../hooks/useLenis";
import "./Header.css";

const MENU_ITEMS = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "WORK", href: "#program" },
  { label: "SKILLS", href: "#skills" },
];

function SpeakerIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />

      {on ? (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </g>
      ) : (
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M16 9l6 6M22 9l-6 6" />
        </g>
      )}
    </svg>
  );
}

export default function Header({ visible }) {
  const root = useRef(null);
  const [open, setOpen] = useState(false);

  const { enabled, toggle } = useSound();
  const lenis = useLenisInstance();

  useGSAP(
    () => {
      gsap.to(root.current.querySelectorAll(".js-ui"), {
        autoAlpha: visible ? 1 : 0,
        y: visible ? 0 : -14,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
      });
    },
    { scope: root, dependencies: [visible] },
  );

  // Menu animation
  useGSAP(
    () => {
      const menu = root.current.querySelector(".js-menu");
      const links = menu.querySelectorAll(".js-menu-item");

      if (open) {
        lenis?.stop();

        gsap
          .timeline()
          .set(menu, { autoAlpha: 1 })
          .fromTo(
            menu,
            { clipPath: "circle(0% at 96% 4%)" },
            {
              clipPath: "circle(150% at 96% 4%)",
              duration: 0.8,
              ease: "expo.inOut",
            },
          )
          .fromTo(
            links,
            { yPercent: 110, rotate: 4 },
            {
              yPercent: 0,
              rotate: 0,
              duration: 0.7,
              stagger: 0.07,
              ease: "back.out(1.8)",
            },
            "-=0.35",
          );
      } else if (gsap.getProperty(menu, "opacity") > 0) {
        gsap
          .timeline({
            onComplete: () => lenis?.start(),
          })
          .to(links, {
            yPercent: -110,
            duration: 0.3,
            stagger: 0.03,
            ease: "power2.in",
          })
          .to(
            menu,
            {
              clipPath: "circle(0% at 96% 4%)",
              duration: 0.6,
              ease: "expo.inOut",
            },
            "-=0.1",
          )
          .set(menu, { autoAlpha: 0 });
      }
    },
    { scope: root, dependencies: [open, lenis] },
  );

  // Navigation scroll
  const go = (e, href) => {
    e.preventDefault();

    setOpen(false);

    setTimeout(() => {
      if (lenis) {
        lenis.scrollTo(href === "#home" ? 0 : href, {
          duration: 1.6,
        });
      } else {
        document.querySelector(href)?.scrollIntoView({
          behavior: "smooth",
        });
      }
    }, 750);
  };

  return (
    <header className="ui" ref={root}>
      {/* LOGO */}
      <a
        href="#home"
        className="ui__logo js-ui"
        aria-label="Home"
        onClick={(e) => go(e, "#home")}
      >
        <span>{site.logo}</span>
      </a>

      {/* RIGHT BUTTONS */}
      <div className="ui__right">
        {/* SOUND */}
        <button
          type="button"
          className="ui__btn ui__btn--icon js-ui"
          onClick={toggle}
          aria-pressed={enabled}
          aria-label={enabled ? "Mute sound" : "Turn sound on"}
        >
          <SpeakerIcon on={enabled} />
        </button>

        {/* MENU */}
        <button
          type="button"
          className="ui__btn js-ui"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="site-menu"
        >
          {open ? "CLOSE" : "MENU"}
        </button>
      </div>

      {/* FULL SCREEN NAVIGATION */}
      <nav className="menu js-menu" id="site-menu" aria-hidden={!open}>
        <ul className="menu__list">
          {MENU_ITEMS.map((item, i) => (
            <li key={item.href} className="menu__row">
              <a
                className="menu__link js-menu-item"
                href={item.href}
                onClick={(e) => go(e, item.href)}
                tabIndex={open ? 0 : -1}
              >
                <small>CH {String(i + 1).padStart(2, "0")}</small>

                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* SOCIAL LINKS */}
        <div className="menu__socials">
          {site.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              tabIndex={open ? 0 : -1}
            >
              {s.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
