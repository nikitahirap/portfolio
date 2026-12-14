import { useLenisInstance } from "../../hooks/useLenis";
import { useSound } from "../../hooks/useSound";
import "./NewsCast.css";

/**
 * Intro broadcast that plays inside the RetroTV.
 * The host's captions are typed one after another by RetroTV
 * (elements with .js-cap / .js-nch). While a caption types, RetroTV
 * adds .is-talking to the slide, which moves the host's mouth.
 */
export default function NewsCast({ slide }) {
  const lenis = useLenisInstance();
  const { enabled, needsTap } = useSound();
  const {
    channel = "NH LIVE",
    tag = "HELLO!",
    headline = "HI, I'M NIKITA HIRAP",
    captions = [],
    ticker = "",
    poster = {},
    contactLabel = "CONTACT ME",
    contactHref = "#contact",
  } = slide;

  const goContact = (e) => {
    e.preventDefault();
    if (lenis) lenis.scrollTo(contactHref, { duration: 1.6 });
    else
      document
        .querySelector(contactHref)
        ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="news">
      <div className="news__studio" aria-hidden="true">
        <span className="news__globe" />
        <span className="news__beam news__beam--l" />
        <span className="news__beam news__beam--r" />
      </div>

      {/* top bar */}
      <div className="news__top">
        <span className="news__live">
          <i /> LIVE
        </span>
        <span className="news__channel">{channel}</span>
      </div>

      {/* browser is still blocking sound (no click yet) -> any click/tap on the page starts her voice */}
      {enabled && needsTap && (
        <button type="button" className="news__sound">
          🔊 TAP FOR SOUND
        </button>
      )}

      {/* host */}
      <div className="news__anchor" aria-hidden="true">
        <Anchor />
      </div>
      <div className="news__desk" aria-hidden="true">
        <span>{channel}</span>
      </div>

      {/* poster */}
      <div className="news__poster">
        <div className="news__wanted">{poster.title || "HIRE ME"}</div>
        <div className="news__photo">
          {poster.photo ? (
            <img
              src={poster.photo}
              alt={poster.name || "Nikita Hirap"}
              draggable="false"
            />
          ) : (
            <Silhouette />
          )}
        </div>
        <div className="news__pname">{poster.name || "NIKITA HIRAP"}</div>
        <div className="news__crime">
          {poster.crime || "FULL-STACK DEVELOPER"}
        </div>
        <div className="news__reward">{poster.reward || "AVAILABLE NOW"}</div>
      </div>

      {/* lower third: what she is saying */}
      <div className="news__lower">
        <div className="news__tag">{tag}</div>
        <div className="news__head">{headline}</div>
        <div className="news__caps">
          {captions.map((line, i) => (
            <div className="news__cap js-cap" key={i}>
              {[...line].map((c, ci) => (
                <span className="js-nch" key={ci}>
                  {c === " " ? "\u00a0" : c}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ticker + contact */}
      <div className="news__ticker">
        <div className="news__crawl">
          <span>{ticker}</span>
          <span aria-hidden="true">{ticker}</span>
        </div>
        <a className="news__contact" href={contactHref} onClick={goContact}>
          {contactLabel}
        </a>
      </div>
    </div>
  );
}

/* Original cartoon host (talks via .is-talking on the slide) */
function Anchor() {
  return (
    <svg viewBox="0 0 200 220" className="anchor">
      {/* hair back */}
      <path
        d="M48 92 C40 40 70 14 102 14 C138 14 162 40 154 96 L160 150 L42 150 Z"
        fill="#2b1630"
      />
      {/* neck */}
      <rect x="88" y="118" width="26" height="30" rx="8" fill="#e9a982" />
      {/* blazer */}
      <path
        d="M22 220 C24 170 50 146 100 142 C150 146 176 170 178 220 Z"
        fill="#e2336f"
      />
      <path d="M100 146 L80 146 L100 196 L120 146 Z" fill="#fff4f8" />
      <path d="M78 146 L100 200 L70 220 L58 160 Z" fill="#b8205a" />
      <path d="M122 146 L100 200 L130 220 L142 160 Z" fill="#b8205a" />
      <circle cx="137" cy="178" r="4" fill="#ffd24a" />
      {/* face */}
      <ellipse cx="101" cy="84" rx="40" ry="46" fill="#f2b892" />
      {/* fringe */}
      <path
        d="M60 78 C62 40 92 30 112 34 C132 38 146 56 144 80 C128 62 104 52 86 58 C74 62 66 70 60 78 Z"
        fill="#2b1630"
      />
      {/* cheeks */}
      <ellipse cx="78" cy="100" rx="8" ry="5" fill="#ff8fa6" opacity="0.6" />
      <ellipse cx="124" cy="100" rx="8" ry="5" fill="#ff8fa6" opacity="0.6" />
      {/* eyes */}
      <g className="anchor__eyes">
        <ellipse cx="85" cy="86" rx="5" ry="6.5" fill="#2b1630" />
        <ellipse cx="117" cy="86" rx="5" ry="6.5" fill="#2b1630" />
        <circle cx="87" cy="84" r="1.6" fill="#fff" />
        <circle cx="119" cy="84" r="1.6" fill="#fff" />
      </g>
      <path
        d="M76 74 Q85 70 93 74"
        stroke="#2b1630"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M109 74 Q117 70 126 74"
        stroke="#2b1630"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* mouth */}
      <ellipse
        className="anchor__mouth"
        cx="101"
        cy="110"
        rx="9"
        ry="5"
        fill="#7a1638"
      />
      {/* earpiece */}
      <circle cx="140" cy="92" r="3.5" fill="#1a1a1a" />
      <path
        d="M140 95 Q146 115 132 128"
        stroke="#1a1a1a"
        strokeWidth="1.6"
        fill="none"
      />
    </svg>
  );
}

function Silhouette() {
  return (
    <svg viewBox="0 0 100 100" className="news__sil" aria-hidden="true">
      <rect width="100" height="100" fill="#d9c8a4" />
      <path
        d="M30 40 C28 22 40 12 52 12 C66 12 76 24 72 46 L76 74 L24 74 Z"
        fill="#3e2f20"
      />
      <path
        d="M50 22 C63 22 70 32 70 45 C70 58 62 67 50 67 C38 67 30 58 30 45 C30 32 37 22 50 22 Z"
        fill="#5a4630"
      />
      <path
        d="M12 100 C14 80 30 70 50 70 C70 70 86 80 88 100 Z"
        fill="#5a4630"
      />
      <text
        x="50"
        y="50"
        textAnchor="middle"
        fontSize="22"
        fontWeight="900"
        fill="#d9c8a4"
        fontFamily="Arial Black, sans-serif"
      >
        ?
      </text>
    </svg>
  );
}
