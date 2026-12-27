"use client";

import { ArrowDown, ArrowDownRight, ArrowUpRight, Gem, ScanLine } from "lucide-react";
import type { RefObject } from "react";
import { chapters, details, partNames, type PartName, type ViewMode } from "../story/choreography";

export function OverlaySections({ phase, go }: { phase: number; go: (progress: number) => void }) {
  return <div className="story-editorial">
    <section id="prologue" className="story-chapter" aria-hidden={phase !== 0} inert={phase !== 0}>
      <p className="story-eyebrow"><span /> THE SOLITAIRE STUDY</p>
      <h1>Crafted down<br />to every <em>micron.</em></h1>
      <p className="story-body">A closer look at the Aurelia Solitaire. Follow each element as it comes apart, then watch the ring take shape again.</p>
      <div className="story-actions">
        <button className="story-primary" onClick={() => go(chapters[1].jump)}>Explore the anatomy <ArrowDownRight size={17} strokeWidth={1.55} /></button>
        <button className="story-text-button" onClick={() => go(1)}>Enter the atelier <ArrowUpRight size={15} strokeWidth={1.45} /></button>
      </div>
    </section>
    <section id="deconstruction" className="story-chapter" aria-hidden={phase !== 1} inert={phase !== 1}>
      <p className="story-eyebrow"><span /> DECONSTRUCTION</p>
      <h2>Beauty, <em>in parts.</em></h2>
      <p className="story-body">The diamond lifts from its claws, the gallery clears the shank, and the pavé rows open to reveal the shoulders beneath.</p>
      <ul className="anatomy-list">
        <li><span>01</span> Brilliant-cut center</li><li><span>02</span> Six gold claws</li><li><span>03</span> Cathedral gallery</li><li><span>04</span> Micro-pavé shoulders</li>
      </ul>
    </section>
    <section id="precision" className="story-chapter" aria-hidden={phase !== 2} inert={phase !== 2}>
      <p className="story-eyebrow"><span /> PRECISION INSPECTION</p>
      <h2>Every facet <em>counts.</em></h2>
      <p className="story-body">See how the open gallery admits light and how the pavé follows the curve of the band.</p>
      <dl className="precision-specs">
        <div><dt>CENTER STONE</dt><dd>1.00 ct</dd><small>Round brilliant</small></div>
        <div><dt>GOLD FINENESS</dt><dd>18K</dd><small>750 hallmark</small></div>
        <div><dt>ACCENT STONES</dt><dd>12</dd><small>Micro-pavé</small></div>
      </dl>
    </section>
    <section id="reassembly" className="story-chapter" aria-hidden={phase !== 3} inert={phase !== 3}>
      <p className="story-eyebrow"><span /> REASSEMBLY</p>
      <h2>Back in <em>place.</em></h2>
      <p className="story-body">The gallery meets the shoulders. Each claw settles against the crown, and the diamond seats into its setting.</p>
      <div className="craft-mark"><Gem size={18} strokeWidth={1.35} /> SIX-CLAW SOLITAIRE SETTING</div>
    </section>
    <section id="atelier" className="story-chapter" aria-hidden={phase !== 4} inert={phase !== 4}>
      <p className="story-eyebrow"><span /> THE ATELIER</p>
      <h2>Make it <em>yours.</em></h2>
      <p className="story-body">Choose the metal, stone, and words that make this solitaire yours.</p>
    </section>
  </div>;
}

export function PartCallouts({ labels }: { labels: RefObject<Partial<Record<PartName, HTMLDivElement>>> }) {
  return <div className="story-callouts" aria-hidden="true">
    {partNames.map((name) => <div key={name} className="story-callout" data-part={name} data-direction={details[name].direction}
      ref={(element) => { if (element) labels.current[name] = element; else delete labels.current[name]; }}>
      <i /><div><strong>{details[name].name}</strong><small>{details[name].spec}</small></div>
    </div>)}
  </div>;
}

export function SceneHud({ phase, mode, caption }: { phase: number; mode: ViewMode; caption: string }) {
  return <div className="story-scene-hud" aria-hidden="true">
    <div className="story-corner story-corner--tl" /><div className="story-corner story-corner--tr" />
    <div className="story-corner story-corner--bl" /><div className="story-corner story-corner--br" />
    <div className="story-stage-status"><span /> {mode === "fallback" ? "PHOTO VIEW" : chapters[phase].status}</div>
    <div className="story-object-caption"><ScanLine size={16} strokeWidth={1.1} />
      <span>THE AURELIA SOLITAIRE<small>{caption}</small></span>
    </div>
  </div>;
}

export function StoryProgress({ phase, go, counter }: { phase: number; go: (progress: number) => void; counter: RefObject<HTMLSpanElement | null> }) {
  return <footer className="story-footer">
    <button className="story-scroll-sign" onClick={() => go(phase === 4 ? 0 : chapters[phase + 1].jump)} aria-label={phase === 4 ? "Return to the beginning" : "Go to the next chapter"}>
      <span><ArrowDown size={15} strokeWidth={1.4} className={phase === 4 ? "story-up-arrow" : ""} /></span>
      <b>{phase === 4 ? "BACK TO TOP" : "SCROLL TO EXPLORE"}</b>
    </button>
    <nav aria-label="Experience chapters" className="story-chapter-nav">
      {chapters.map(({ id, name, jump }, index) => <button key={id} aria-current={phase === index ? "step" : undefined}
        aria-label={name} onClick={() => go(jump)}><i /><span>{String(index + 1).padStart(2, "0")} <b>{name}</b></span></button>)}
    </nav>
    <div className="story-percentage" aria-label="Scroll progress"><span ref={counter}>000</span><small>%</small></div>
  </footer>;
}
