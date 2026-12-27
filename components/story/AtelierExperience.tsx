"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gem } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { metals, productHref, solitaire, stones, type Metal, type Stone } from "../../data/products";
import { MaisonSections } from "./MaisonSections";
import { makeDesign } from "../shop/design";
import { SiteHeader } from "../shop/SiteHeader";
import { useConfiguration, useShop } from "../shop/ShopProvider";
import { ConfiguratorBar } from "../ui/ConfiguratorBar";
import { OverlaySections, PartCallouts, SceneHud, StoryProgress } from "../ui/OverlaySections";
import type { CameraAction, SceneAdvance } from "../three/ScrollScene";
import { chapters, phaseFor, type MotionFrame, type PartName, type ViewMode } from "./choreography";

const ScrollScene = dynamic(() => import("../three/ScrollScene"), { ssr: false });

export function AtelierExperience() {
  const track = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const labels = useRef<Partial<Record<PartName, HTMLDivElement>>>({});
  const frame = useRef<MotionFrame>({ progress: 0, seconds: 0, reduced: false });
  const advance = useRef<SceneAdvance | null>(null);
  const command = useRef<CameraAction | null>(null);
  const controller = useRef<ScrollTrigger | null>(null);
  const scroller = useRef<Lenis | null>(null);
  const currentPhase = useRef(0);
  const stageVisible = useRef(true);
  const [phase, setPhase] = useState(0);
  const [mode, setMode] = useState<ViewMode>("loading");
  const [config, setConfig] = useConfiguration(solitaire);
  const { drawer, addToBag, toggleSave, wishlist } = useShop();
  const isInteractive = phase === 4 && mode === "ready" && !drawer;
  const saved = wishlist.some(({ id }) => id === makeDesign(solitaire, config).id);

  const ready = useCallback(() => setMode("ready"), []);
  const unavailable = useCallback(() => {
    for (const label of Object.values(labels.current)) if (label) label.style.opacity = "0";
    setMode("fallback");
  }, []);

  useEffect(() => {
    if (!track.current) return;
    const observer = new IntersectionObserver(([entry]) => { stageVisible.current = entry.isIntersecting; });
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.enable();
    const conditions = gsap.matchMedia();
    conditions.add({
      standard: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      const element = track.current;
      if (!element) return;
      const reduced = Boolean(context.conditions?.reduced);
      frame.current.reduced = reduced;
      const lenis = reduced ? null : new Lenis({ autoRaf: false, smoothWheel: true, lerp: .115 });
      scroller.current = lenis;
      const animation = { progress: 0 };
      const sync = () => {
        const progress = Math.max(0, Math.min(1, animation.progress));
        frame.current.progress = progress;
        const index = phaseFor(progress);
        const percent = Math.round(progress * 100);
        if (counter.current) counter.current.textContent = String(percent).padStart(3, "0");
        if (deck.current) deck.current.style.setProperty("--progress", `${progress * 100}%`);
        if (index !== currentPhase.current) {
          currentPhase.current = index;
          setPhase(index);
        }
      };
      const tween = gsap.to(animation, {
        progress: 1,
        ease: "none",
        onUpdate: sync,
        scrollTrigger: {
          trigger: element,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 1,
          invalidateOnRefresh: true,
        },
      });
      controller.current = tween.scrollTrigger ?? null;
      const onScroll = () => ScrollTrigger.update();
      lenis?.on("scroll", onScroll);
      const tick = (seconds: number) => {
        lenis?.raf(seconds * 1000);
        if (document.hidden || !stageVisible.current) return;
        frame.current.seconds = seconds;
        advance.current?.(seconds, true);
      };
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);
      const refresh = () => ScrollTrigger.refresh();
      const orient = () => { lenis?.resize(); refresh(); };
      window.addEventListener("orientationchange", orient);
      refresh();
      sync();
      return () => {
        window.removeEventListener("orientationchange", orient);
        gsap.ticker.remove(tick);
        lenis?.off("scroll", onScroll);
        lenis?.destroy();
        tween.scrollTrigger?.kill();
        tween.kill();
        scroller.current = null;
        controller.current = null;
      };
    });
    return () => {
      conditions.revert();
      ScrollTrigger.disable();
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  useEffect(() => {
    if (drawer) scroller.current?.stop();
    else scroller.current?.start();
  }, [drawer]);

  function go(progress: number) {
    const trigger = controller.current;
    const position = trigger
      ? trigger.start + (trigger.end - trigger.start) * progress
      : (track.current?.offsetHeight ?? innerHeight) * progress - innerHeight * progress;
    if (scroller.current) scroller.current.scrollTo(position, { duration: 1.25, force: true });
    else window.scrollTo({ top: position, behavior: "instant" });
  }

  const metal = config.metal === "Platinum" ? "950 PLATINUM" : `18K ${config.metal.toUpperCase()}`;
  return <div className="atelier-experience" data-phase={phase} data-view={mode}>
      <a className="skip-link" href="#atelier" onClick={(event) => { event.preventDefault(); go(1); }}>Skip to customization</a>
      <div className="story-backdrop" aria-hidden="true"><i /><i /><i /></div>
      <div className="story-poster" aria-hidden="true" />
      <div className="story-canvas">
        {mode !== "fallback" && <ScrollScene config={config} interactive={isInteractive} frame={frame} advance={advance} labels={labels}
          command={command} surface={surface} onReady={ready} onUnavailable={unavailable} />}
      </div>
      <div className={`story-rotate-surface${isInteractive ? " story-rotate-surface--active" : ""}`} ref={surface} aria-hidden="true" />
      <main className="story-track" ref={track}>
        <div className="story-deck" ref={deck}>
          <SiteHeader landing={{ prologue: () => go(0), precision: () => go(chapters[2].jump), atelier: () => go(1) }} />
          <SceneHud phase={phase} mode={mode} caption={`${metal} · ${config.stone.toUpperCase()}`} />
          {mode === "loading" && <div className="story-loading" role="status"><Gem size={20} strokeWidth={1.1} /><span>Preparing the studio</span><i /></div>}
          <OverlaySections phase={phase} go={go} />
          {phase === 0 && <details className="hero-alloy-preview">
            <summary>Preview metals and gemstones</summary>
            <div>
              <label>Metal<select aria-label="Preview hero metal" value={config.metal} onChange={(event) => setConfig({ ...config, metal: event.target.value as Metal })}>
                {Object.keys(metals).map((metal) => <option key={metal}>{metal}</option>)}
              </select></label>
              <label>Gemstone<select aria-label="Preview hero gemstone" value={config.stone} onChange={(event) => setConfig({ ...config, stone: event.target.value as Stone })}>
                {Object.keys(stones).map((stone) => <option key={stone}>{stone}</option>)}
              </select></label>
            </div>
          </details>}
          <PartCallouts labels={labels} />
          <ConfiguratorBar open={phase === 4} config={config} onChange={setConfig} onAdd={() => addToBag(solitaire, config)} onSave={() => toggleSave(solitaire, config)} saved={saved}
            available={mode === "ready"} camera={(action) => { command.current = action; }} />
          <StoryProgress phase={phase} go={go} counter={counter} />
        </div>
      </main>
      <nav className="story-next" aria-label="Continue exploring">
        <Link href="/collections" className="button button--outline-light">Explore the catalog <ArrowUpRight size={16} /></Link>
        <Link href={productHref(solitaire)} className="button button--gold">Open the full customizer <ArrowUpRight size={16} /></Link>
      </nav>
      <MaisonSections />
    </div>;
}
