'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, X } from 'lucide-react';
import { RING_SIZE_GUIDE } from '@/data/products';

interface RingSizeModalProps {
  isOpen: boolean;
  currentSize: string;
  onSelectSize: (size: string) => void;
  onClose: () => void;
}

export function RingSizeModal({
  isOpen,
  currentSize,
  onSelectSize,
  onClose,
}: RingSizeModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/78 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl bg-[#131210] border border-[rgba(245,240,230,0.14)] p-7 md:p-8 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Ring Size Guide"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-5 p-2 text-[#C8C0B2] hover:text-[#F5F0E6]"
              aria-label="Close ring size guide"
            >
              <X className="h-5 w-5" strokeWidth={1.3} />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <Ruler className="h-4 w-4 text-[#C9A86A]" strokeWidth={1.4} />
              <span className="editorial-kicker text-[10px]">Precision Fit Guide</span>
            </div>
            <h2 className="font-display text-3xl text-[#F5F0E6]">
              International Ring Size Chart
            </h2>
            <p className="mt-2 text-xs text-[#8C8476] leading-relaxed">
              Measure the inner diameter of a well-fitting ring across its widest point. Select any
              row below to apply that size directly to your configuration.
            </p>

            <div className="mt-6 border border-[rgba(245,240,230,0.1)] overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B0A09] text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    <th className="py-3 px-4 font-normal">US</th>
                    <th className="py-3 px-4 font-normal">UK</th>
                    <th className="py-3 px-4 font-normal">EU</th>
                    <th className="py-3 px-4 font-normal">Diameter</th>
                    <th className="py-3 px-4 font-normal">Circumf.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(245,240,230,0.07)]">
                  {RING_SIZE_GUIDE.map((row) => {
                    const active = currentSize === row.us;
                    return (
                      <tr
                        key={row.us}
                        onClick={() => {
                          onSelectSize(row.us);
                          onClose();
                        }}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C9A86A]/18 text-[#F5F0E6]'
                            : 'text-[#C8C0B2] hover:bg-[#1C1A16]'
                        }`}
                      >
                        <td className="py-3 px-4 font-medium tabular-nums">
                          {row.us}
                          {active && (
                            <span className="ml-2 text-[9px] uppercase tracking-[0.15em] text-[#C9A86A]">
                              Selected
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">{row.uk}</td>
                        <td className="py-3 px-4 tabular-nums">{row.eu}</td>
                        <td className="py-3 px-4 tabular-nums">{row.mm}</td>
                        <td className="py-3 px-4 tabular-nums">{row.circ}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 bg-[#0B0A09] border border-[rgba(245,240,230,0.08)] p-4 text-[11px] text-[#8C8476] space-y-1.5">
              <p className="text-[#F5F0E6] uppercase tracking-[0.16em] text-[10px]">
                Atelier Sizing Tip
              </p>
              <p>
                Measure in the evening when fingers are warmest. For wider bands (Pavé Halo or
                Trilogy), consider going up half a size for effortless comfort. Complimentary
                resizing is included within 30 days.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
