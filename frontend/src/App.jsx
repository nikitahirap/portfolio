import { useCallback, useState } from "react";
import { preloadAssets } from "./config/site";
import { LenisContext, useLenis } from "./hooks/useLenis";
import { SoundProvider } from "./hooks/useSound";
import Loader from "./components/Loader/Loader";
import Header from "./components/Header/Header";
import Hero from "./components/Hero/Hero";
import About from "./components/about/About";
import Work from "./components/Work/Work";
import Skill from "./components/Skill/Skill";
import Cursor from "./components/Cursor/Cursor";
import Grain from "./components/Grain/Grain";

// phase: 'loading' (counter) -> 'intro' (TV power-on) -> 'ready' (scroll unlocked)
export default function App() {
  const [phase, setPhase] = useState("loading");
  const lenis = useLenis(phase === "ready");

  const onLoaded = useCallback(() => setPhase("intro"), []);
  const onIntroDone = useCallback(() => setPhase("ready"), []);

  return (
    <SoundProvider>
      <LenisContext.Provider value={lenis}>
        <Grain />
        <Cursor />
        {phase === "loading" && (
          <Loader assets={preloadAssets} onDone={onLoaded} />
        )}
        <Header visible={phase === "ready"} />
        <main>
          <Hero play={phase !== "loading"} onIntroDone={onIntroDone} />
          <About />
          <Work />
          <Skill />

        
        </main>
      </LenisContext.Provider>
    </SoundProvider>
  );
}
