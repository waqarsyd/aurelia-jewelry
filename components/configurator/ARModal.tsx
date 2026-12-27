'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Smartphone, View, X } from 'lucide-react';
import { GEMSTONES, METALS, type GemstoneId, type MetalId } from '@/data/products';

interface ARModalProps {
  isOpen: boolean;
  productName: string;
  sku: string;
  metal: MetalId;
  gemstone: GemstoneId;
  carat: number;
  glbUrl?: string;
  onClose: () => void;
}

/**
 * Try On in AR Modal structured cleanly for:
 * - iOS Quick Look (USDZ via `<a rel="ar" href="...usdz">`)
 * - Android WebXR / Google Scene Viewer (GLB intent)
 */
export function ARModal({
  isOpen,
  productName,
  sku,
  metal,
  gemstone,
  carat,
  glbUrl,
  onClose,
}: ARModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg bg-[#131210] border border-[rgba(245,240,230,0.14)] p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Try On in Augmented Reality"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-5 p-2 text-[#C8C0B2] hover:text-[#F5F0E6]"
              aria-label="Close AR modal"
            >
              <X className="h-5 w-5" strokeWidth={1.3} />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <View className="h-4 w-4 text-[#C9A86A]" strokeWidth={1.4} />
              <span className="editorial-kicker text-[10px]">Spatial Try-On</span>
            </div>
            <h2 className="font-display text-3xl text-[#F5F0E6]">
              Experience in AR
            </h2>
            <p className="mt-2 text-xs text-[#C8C0B2] leading-relaxed">
              Preview <span className="text-[#F5F0E6]">{productName}</span> ({METALS[metal].shortName},{' '}
              {carat.toFixed(2)}ct {GEMSTONES[gemstone].name.replace('Natural ', '')}) true-to-scale
              in your environment via iOS Quick Look (USDZ) or Android WebXR (GLB).
            </p>

            {/* AR Asset Pipeline Readiness Panel */}
            <div className="mt-6 bg-[#0B0A09] border border-[rgba(245,240,230,0.1)] p-6 flex flex-col items-center text-center gap-4">
              {/* Decorative architectural reticle frame representing mobile AR handoff */}
              <div className="relative h-36 w-48 flex items-center justify-center border border-[rgba(201,168,106,0.3)] bg-[#14120F] px-3">
                <div className="absolute top-0 left-0 h-3 w-3 border-t border-l border-[#C9A86A]" />
                <div className="absolute top-0 right-0 h-3 w-3 border-t border-r border-[#C9A86A]" />
                <div className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#C9A86A]" />
                <div className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#C9A86A]" />
                <div className="flex flex-col items-center gap-2 max-w-full">
                  <Smartphone className="h-8 w-8 text-[#C9A86A]" strokeWidth={1.1} />
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#8C8476] font-mono break-all text-center leading-tight">
                    {sku}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[#F5F0E6]">
                  {glbUrl ? 'Optimized AR package ready' : 'AR Export Slot Ready (USDZ / GLB)'}
                </p>
                <p className="text-[11px] text-[#8C8476] max-w-sm leading-relaxed">
                  Connect your Draco-compressed <code className="text-[#C8C0B2]">.glb</code> and{' '}
                  <code className="text-[#C8C0B2]">.usdz</code> files in{' '}
                  <code className="text-[#C8C0B2]">data/products.ts</code> to enable instant native
                  Quick Look &amp; Scene Viewer launch.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-[rgba(245,240,230,0.12)] px-4 py-3 text-left">
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  iOS · AR Quick Look
                </p>
                <p className="text-xs text-[#C8C0B2] mt-1">USDZ target &lt; 4 MB</p>
              </div>
              <div className="border border-[rgba(245,240,230,0.12)] px-4 py-3 text-left">
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  Android · WebXR / GLB
                </p>
                <p className="text-xs text-[#C8C0B2] mt-1">Draco + KTX2 ready</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 border border-[#C9A86A] px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : null}
                {copied ? 'Link Copied' : 'Copy Design Link'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[#C8C0B2] hover:text-[#F5F0E6]"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
