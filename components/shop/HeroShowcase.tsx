'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ArrowRight, Box } from 'lucide-react';
import { GEMSTONES, METALS, type GemstoneId, type MetalId } from '@/data/products';

const HeroCanvas = dynamic(
  () => import('@/components/three/HeroCanvas').then((m) => m.HeroCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex flex-col items-center justify-center">
        <div className="h-8 w-8 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin" />
      </div>
    ),
  }
);

export function HeroShowcase() {
  const [heroMetal, setHeroMetal] = useState<MetalId>('yellow-gold');
  const [heroGem, setHeroGem] = useState<GemstoneId>('diamond');

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#0B0A09] flex items-center">
      {/* Subtle architectural radial glow behind 3D sculpture */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 68% 48%, rgba(201,168,106,0.13) 0%, rgba(17,16,14,0.45) 38%, rgba(11,10,9,1) 74%)',
        }}
      />

      {/* Right / Full-bleed Live 3D Ring Stage (pointer-events-none on canvas so scroll is never trapped) */}
      <div className="absolute inset-0 lg:left-[26%] z-0 opacity-95">
        <HeroCanvas metal={heroMetal} gemstone={heroGem} />
      </div>

      {/* Bottom & Left legibility scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0A09] via-[#0B0A09]/72 to-transparent lg:w-[62%] z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B0A09] to-transparent z-10" />

      {/* Foreground Editorial Content */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 md:px-10 pt-28 pb-16 flex flex-col justify-between min-h-[100svh]">
        <div className="flex-1 flex items-center">
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="editorial-kicker mb-6"
            >
              Haute Joaillerie · 3D Bespoke Atelier
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-5xl sm:text-6xl lg:text-[76px] font-light text-[#F5F0E6] leading-[1.02] tracking-[-0.015em]"
            >
              Light Sculpted <br />
              <span className="italic text-[#E2C893]">in Precious Metal</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 text-sm sm:text-base text-[#C8C0B2] leading-[1.75] max-w-md font-light"
            >
              Individually forged rings, pendants, and high jewelry crafted with ethically sourced
              GIA &amp; IGI gemstones. Inspect every facet and commission your piece in real-time 3D.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                href={`/configure/celeste-cathedral-solitaire?metal=${heroMetal}&gemstone=${heroGem}`}
                id="hero-customize-btn"
                className="inline-flex items-center gap-3 bg-[#C9A86A] text-[#0B0A09] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#E2C893] transition-colors"
              >
                <Box className="h-3.5 w-3.5" strokeWidth={1.6} />
                Launch 3D Configurator
              </Link>

              <Link
                href="/catalog"
                id="hero-collections-btn"
                className="inline-flex items-center gap-2.5 border border-[rgba(245,240,230,0.24)] px-7 py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#F5F0E6] hover:border-[#C9A86A] hover:text-[#E2C893] transition-colors"
              >
                Explore Collections
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom Quiet Live Material Switcher */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="pt-8 border-t border-[rgba(245,240,230,0.09)] flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C8476]">Alloy</span>
              <div className="flex items-center gap-2">
                {(Object.keys(METALS) as MetalId[]).map((mId) => (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => setHeroMetal(mId)}
                    title={METALS[mId].name}
                    aria-label={`Preview hero ring in ${METALS[mId].name}`}
                    className={`h-5 w-5 rounded-full transition-all ${
                      heroMetal === mId
                        ? 'ring-1 ring-[#C9A86A] ring-offset-2 ring-offset-[#0B0A09] scale-110'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                    style={{ background: METALS[mId].swatchGradient }}
                  />
                ))}
              </div>
            </div>

            <div className="hidden sm:block h-4 w-[1px] bg-[rgba(245,240,230,0.14)]" />

            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C8476]">Stone</span>
              <div className="flex items-center gap-2">
                {(Object.keys(GEMSTONES) as GemstoneId[]).map((gId) => (
                  <button
                    key={gId}
                    type="button"
                    onClick={() => setHeroGem(gId)}
                    title={GEMSTONES[gId].name}
                    aria-label={`Preview hero ring with ${GEMSTONES[gId].name}`}
                    className={`h-5 w-5 rounded-full border border-white/25 transition-all ${
                      heroGem === gId
                        ? 'ring-1 ring-[#C9A86A] ring-offset-2 ring-offset-[#0B0A09] scale-110'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: GEMSTONES[gId].swatchHex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#8C8476] tracking-[0.06em]">
            Previewing <span className="text-[#F5F0E6]">{METALS[heroMetal].name}</span> ·{' '}
            <span className="text-[#F5F0E6]">{GEMSTONES[heroGem].name}</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
