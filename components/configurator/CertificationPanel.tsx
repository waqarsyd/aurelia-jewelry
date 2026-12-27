'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, ChevronDown, ShieldCheck, Sparkles } from 'lucide-react';
import {
  GEMSTONES,
  METALS,
  type GemstoneId,
  type MetalId,
} from '@/data/products';

interface CertificationPanelProps {
  metal: MetalId;
  gemstone: GemstoneId;
  sku: string;
  weightGrams: number;
}

export function CertificationPanel({
  metal,
  gemstone,
  sku,
  weightGrams,
}: CertificationPanelProps) {
  const [openSection, setOpenSection] = useState<string | null>('cert');
  const gemSpec = GEMSTONES[gemstone];
  const metalSpec = METALS[metal];

  const sections = [
    {
      id: 'cert',
      icon: Award,
      title: `${gemSpec.certification} Gemological Certification`,
      content: (
        <div className="space-y-3 text-xs text-[#C8C0B2] leading-relaxed">
          <div className="grid grid-cols-2 gap-3 bg-[#0E0D0B] border border-[rgba(245,240,230,0.07)] p-3.5">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#8C8476]">Laboratory</p>
              <p className="text-[#F5F0E6] mt-0.5">{gemSpec.certification} Dossier</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#8C8476]">Origin</p>
              <p className="text-[#F5F0E6] mt-0.5">{gemSpec.origin}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#8C8476]">Grade</p>
              <p className="text-[#F5F0E6] mt-0.5">{gemSpec.clarity}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#8C8476]">Hardness</p>
              <p className="text-[#F5F0E6] mt-0.5">{gemSpec.hardness}</p>
            </div>
          </div>
          <p className="text-[#8C8476]">
            Microscopic girdle inscription matches your dossier number{' '}
            <span className="font-mono text-[#C8C0B2]">{sku}</span> for lifetime verification.
          </p>
        </div>
      ),
    },
    {
      id: 'hallmark',
      icon: ShieldCheck,
      title: 'Hallmark & Precious Metal Assay',
      content: (
        <div className="space-y-2 text-xs text-[#8C8476] leading-relaxed">
          <p>
            Inner shank stamped with assay hallmark{' '}
            <span className="text-[#E2C893] font-mono">{metalSpec.hallmark}</span> verifying{' '}
            <span className="text-[#F5F0E6]">{metalSpec.purity}</span>. Approximate finished metal
            weight: <span className="text-[#F5F0E6]">{weightGrams.toFixed(1)} g</span> (varies
            slightly with selected size).
          </p>
          <p>
            Alloyed from 100% Responsible Jewellery Council (RJC) certified recycled noble metals.
          </p>
        </div>
      ),
    },
    {
      id: 'care',
      icon: Sparkles,
      title: 'Complimentary Care & Warranty',
      content: (
        <ul className="space-y-2 text-xs text-[#8C8476] leading-relaxed list-disc pl-4">
          <li>Annual complimentary ultrasonic cleaning and prong tension inspection.</li>
          <li>One complimentary resizing within 30 days of delivery.</li>
          <li>Lifetime warranty covering manufacturing integrity across every setting.</li>
          <li>
            {gemstone === 'emerald'
              ? 'Avoid ultrasonic cleaners for natural Colombian Emeralds; gently cleanse with lukewarm water and soft chamois.'
              : 'Safe for gentle warm-water soaking and microfiber polishing between salon visits.'}
          </li>
        </ul>
      ),
    },
  ];

  return (
    <div className="border-t border-[rgba(245,240,230,0.1)] divide-y divide-[rgba(245,240,230,0.1)]">
      {sections.map((section) => {
        const Icon = section.icon;
        const expanded = openSection === section.id;
        return (
          <div key={section.id}>
            <button
              type="button"
              onClick={() => setOpenSection(expanded ? null : section.id)}
              className="w-full py-4 flex items-center justify-between text-left group"
              aria-expanded={expanded}
            >
              <span className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#F5F0E6] group-hover:text-[#E2C893] transition-colors">
                <Icon className="h-4 w-4 text-[#C9A86A]" strokeWidth={1.3} />
                {section.title}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#8C8476] transition-transform duration-300 ${
                  expanded ? 'rotate-180 text-[#C9A86A]' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="pb-5">{section.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
