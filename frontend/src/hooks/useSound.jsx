import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const SoundContext = createContext({
  enabled: true,
  needsTap: false,
  toggle() {},
  blip() {},
  say: () => false,
  stopSay() {},
});
export const useSound = () => useContext(SoundContext);

// fired once, on the visitor's first click / tap / key press (when the browser allows sound)
export const SOUND_UNLOCK_EVENT = "nh:sound-unlocked";

const hasSpeech = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

// Has the visitor interacted yet? (browsers block sound before that)
const hasActivated = () => {
  const ua = typeof navigator !== "undefined" ? navigator.userActivation : null;
  return ua ? ua.hasBeenActive : true; // unknown browser -> just try
};

// Pick a natural English (preferably female / Indian-English) voice
function pickVoice(lang = "en-IN") {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith("en"));
  const female =
    /(female|heera|veena|zira|samantha|aria|jenny|neerja|karen|moira|tessa|serena|susan|libby|sonia)/i;
  return (
    en.find((v) => v.lang === lang && female.test(v.name)) ||
    en.find((v) => v.lang === lang) ||
    en.find((v) => female.test(v.name)) ||
    en.find((v) => /google/i.test(v.name)) ||
    en[0] ||
    voices[0]
  );
}

/**
 * Tiny Web-Audio sound system — no audio files needed.
 * Sound is ON by default (the header button = MUTE).
 * ON  = soft CRT hum + "channel switch" blips + news reporter voice.
 * Browsers block sound until the first click / tap / key press anywhere on the page,
 * so we unlock on that first interaction and tell the TV to restart the news with voice.
 */
export function SoundProvider({ children }) {
  const [enabled, setEnabled] = useState(true);
  const canPlayNow = () => hasActivated() && hasSpeech();
  const [needsTap, setNeedsTap] = useState(() => !canPlayNow());
  const ctxRef = useRef(null);
  const humRef = useRef(null);
  const enabledRef = useRef(true);
  const unlockedRef = useRef(canPlayNow());
  const needsTapRef = useRef(!canPlayNow());
  const utterRef = useRef(null); // keep a reference so the browser doesn't drop the 'end' event

  const startHum = (ctx) => {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    const o1 = ctx.createOscillator();
    o1.type = "sawtooth";
    o1.frequency.value = 55;
    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = 110.4;
    o1.connect(filter);
    o2.connect(filter);
    filter.connect(gain).connect(ctx.destination);
    o1.start();
    o2.start();
    humRef.current = gain;
  };

  // create / resume Web Audio and set the hum volume for the current on/off state
  const applyAudio = () => {
    try {
      if (!ctxRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctxRef.current = new AC();
        startHum(ctxRef.current);
      }
      const ctx = ctxRef.current;
      ctx.resume();
      humRef.current.gain.setTargetAtTime(
        enabledRef.current ? 0.018 : 0,
        ctx.currentTime,
        0.15,
      );
    } catch {
      /* audio not available */
    }
  };

  /* ---------- first interaction anywhere = unlock sound ---------- */
  useEffect(() => {
    if (unlockedRef.current) applyAudio(); // browser already allows sound -> start right away

    const unlock = () => {
      if (unlockedRef.current && !needsTapRef.current) return;
      unlockedRef.current = true;
      needsTapRef.current = false;
      setNeedsTap(false);
      applyAudio();
      if (hasSpeech()) {
        // a silent line inside the click unlocks speech for the rest of the visit
        const warm = new SpeechSynthesisUtterance(" ");
        warm.volume = 0;
        window.speechSynthesis.speak(warm);
      }
      window.dispatchEvent(new Event(SOUND_UNLOCK_EVENT));
    };
    const events = ["pointerdown", "click", "keydown", "touchend"];
    const cleanup = () =>
      events.forEach((e) => window.removeEventListener(e, unlock, true));
    events.forEach((e) => window.addEventListener(e, unlock, true));
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- header button: MUTE / UNMUTE ---------- */
  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    if (hasSpeech() && !next) window.speechSynthesis.cancel();
    if (unlockedRef.current) applyAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const blip = useCallback(() => {
    const ctx = ctxRef.current;
    if (!enabledRef.current || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.12);
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  }, []);

  /**
   * Speak a line. Returns true if speaking started, false otherwise (muted / still blocked).
   * onEnd runs once when the line finishes (or is cancelled).
   */
  const say = useCallback((text, onEnd, opts = {}) => {
    if (!enabledRef.current || !unlockedRef.current || !hasSpeech() || !text)
      return false;
    const synth = window.speechSynthesis;
    let finished = false;
    let safety = null;
    const done = (e) => {
      if (finished) return;
      finished = true;
      clearTimeout(safety);
      // browser refused (no click yet) -> show "tap for sound", restart on first tap
      if (e?.error === "not-allowed") {
        unlockedRef.current = false;
        needsTapRef.current = true;
        setNeedsTap(true);
      }
      onEnd?.();
    };
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(opts.lang);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || opts.lang || "en-IN";
    u.rate = opts.rate ?? 1;
    u.pitch = opts.pitch ?? 1.05;
    u.volume = opts.volume ?? 1;
    u.onend = () => done();
    u.onerror = done;
    // safety net: some browsers never fire 'end'
    safety = setTimeout(done, text.length * 120 + 2500);
    utterRef.current = u;
    synth.cancel();
    synth.speak(u);
    return true;
  }, []);

  const stopSay = useCallback(() => {
    if (hasSpeech()) window.speechSynthesis.cancel();
  }, []);

  return (
    <SoundContext.Provider
      value={{ enabled, needsTap, toggle, blip, say, stopSay }}
    >
      {children}
    </SoundContext.Provider>
  );
}
