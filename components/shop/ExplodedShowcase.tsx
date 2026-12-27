'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ExplodedCanvas = dynamic(
  () => import('@/components/three/ExplodedCanvas').then((m) => m.ExplodedCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center">
        <div className="h-7 w-7 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin" />
      </div>
    ),
  }
);

const ANATOMY_STAGES = [
  {
    id: '01',
    title: 'Center Solitaire',
    detail: 'GIA D–E VVS1 round brilliant diamond sculpted with 58 light-return facets.',
    range: [0.05, 0.35],
  },
  {
    id: '02',
    title: 'Micro-Pavé Halo',
    detail: 'Eighteen hand-matched melee diamonds framed along a razor-thin noble collar.',
    range: [0.28, 0.62],
  },
  {
    id: '03',
    title: 'Six-Claw Crown & Gallery',
    detail: 'Hand-burnished talon prongs engineered for unrestricted light circulation.',
    range: [0.52, 0.85],
  },
  {
    id: '04',
    title: 'Comfort-Fit Shank',
    detail: 'Solid recycled Au750 gold band internally lapped for effortless balance.',
    range: [0.74, 1.0],
  },
];

export function ExplodedShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      progressRef.current = 0.85;
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: '+=140%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          // Throttle integer percent display update to keep React overhead minimal
          const nextPct = Math.round(self.progress * 100);
          setPct((prev) => (prev !== nextPct ? nextPct : prev));
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const progress = pct / 100;

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className="relative min-h-screen w-full bg-[#0E0D0B] border-y border-[rgba(245,240,230,0.08)] flex items-center overflow-hidden"
    >
      {/* Radial ambient illumination */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 52% 50%, rgba(201,168,106,0.12) 0%, rgba(14,13,11,0.5) 42%, rgba(11,10,9,1) 78%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] w-full px-6 md:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Editorial Headline + Scroll Readout */}
        <div className="lg:col-span-4 space-y-6">
          <p className="editorial-kicker">Architecture · Exploded View</p>
          <h2 className="font-display text-4xl md:text-5xl font-light text-[#F5F0E6] leading-[1.06] tracking-[-0.015em]">
            Every Layer <span className="italic text-[#E2C893]">Unfolded</span>
          </h2>
          <p className="text-sm text-[#C8C0B2] leading-[1.8]">
            Scroll to separate the solitaire stone, micro-pavé collar, pierced gallery, and solid
            comfort-fit shank—engineered as a single modular assembly.
          </p>

          <div className="pt-4 space-y-2 max-w-xs">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#8C8476]">
              <span>Separation</span>
              <span className="font-mono text-[#E2C893] tabular-nums">{pct}%</span>
            </div>
            <div className="h-[1px] w-full bg-[rgba(245,240,230,0.14)] overflow-hidden">
              <div
                className="h-full bg-[#C9A86A] transition-[width] duration-75"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="pt-3">
            <Link
              href="/product/lumiere-pave-halo-ring?explode=1"
              className="inline-flex items-center gap-2.5 border border-[#C9A86A]/70 px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-[#E2C893] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
            >
              Inspect in 3D Configurator
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
            </Link>
          </div>
        </div>

        {/* Center: Live Scrubbed 3D Exploded Ring */}
        <div className="lg:col-span-5 h-[54vh] min-h-[380px] lg:h-[78vh]">
          <ExplodedCanvas progressRef={progressRef} />
        </div>

        {/* Right: Synchronized Layer Callouts */}
        <div className="lg:col-span-3 space-y-6">
          {ANATOMY_STAGES.map((stage) => {
            const active = progress >= stage.range[0] && progress <= stage.range[1] + 0.25;
            return (
              <div
                key={stage.id}
                className={`pl-5 border-l transition-all duration-500 ${
                  active
                    ? 'border-[#C9A86A] opacity-100'
                    : 'border-[rgba(245,240,230,0.14)] opacity-45'
                }`}
              >
                <p className="text-[10px] font-mono tracking-[0.2em] text-[#C9A86A]">
                  {stage.id}
                </p>
                <h3 className="font-display text-2xl text-[#F5F0E6] mt-0.5">{stage.title}</h3>
                <p className="text-xs text-[#8C8476] mt-1 leading-relaxed">{stage.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
