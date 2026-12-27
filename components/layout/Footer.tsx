import React from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/ui/BrandMark';

export function Footer() {
  return (
    <footer className="bg-[#0B0A09] border-t border-[rgba(245,240,230,0.1)] text-[#C8C0B2]">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[rgba(245,240,230,0.08)]">
          {/* Maison Wordmark */}
          <div className="md:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3 text-[#F5F0E6]">
              <BrandMark className="h-6 w-6 text-[#C9A86A]" />
              <span className="font-display text-2xl tracking-[0.22em] uppercase">Aurelia</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#8C8476] max-w-sm">
              Sculptural high jewelry individually crafted in recycled 18K gold and platinum 950.
              Every solitaire carries full GIA or IGI provenance and laser-inscribed certification.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 space-y-4">
            <p className="editorial-kicker text-[10px]">Collections</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/catalog?category=rings" className="hover:text-[#F5F0E6] transition-colors">
                  Rings
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=necklaces" className="hover:text-[#F5F0E6] transition-colors">
                  Necklaces
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=earrings" className="hover:text-[#F5F0E6] transition-colors">
                  Earrings
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=bracelets" className="hover:text-[#F5F0E6] transition-colors">
                  Bracelets
                </Link>
              </li>
            </ul>
          </div>

          {/* Atelier */}
          <div className="md:col-span-3 space-y-4">
            <p className="editorial-kicker text-[10px]">Bespoke Atelier</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/configure/celeste-cathedral-solitaire" className="hover:text-[#F5F0E6] transition-colors">
                  3D Ring Configurator
                </Link>
              </li>
              <li>
                <Link href="/configure/solstice-emerald-pendant" className="hover:text-[#F5F0E6] transition-colors">
                  3D Pendant Studio
                </Link>
              </li>
              <li>
                <Link href="/#certifications" className="hover:text-[#F5F0E6] transition-colors">
                  GIA &amp; IGI Certification
                </Link>
              </li>
              <li>
                <Link href="/#savoir-faire" className="hover:text-[#F5F0E6] transition-colors">
                  Ethics &amp; Traceability
                </Link>
              </li>
            </ul>
          </div>

          {/* Salons */}
          <div className="md:col-span-3 space-y-4">
            <p className="editorial-kicker text-[10px]">Private Salons</p>
            <div className="space-y-3 text-sm text-[#8C8476]">
              <div>
                <p className="text-[#F5F0E6]">Paris Flagship</p>
                <p>18 Place Vendôme, 75001 Paris</p>
              </div>
              <div>
                <p className="text-[#F5F0E6]">New York Salon</p>
                <p>712 Fifth Avenue, Suite 1400</p>
              </div>
              <div>
                <p className="text-[#F5F0E6]">Mumbai Appointment</p>
                <p>Kala Ghoda Heritage Precinct</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C8476]">
          <p>© {new Date().getFullYear()} Aurelia Fine Jewelry. All rights reserved.</p>
          <div className="flex items-center gap-6 tracking-[0.14em] uppercase text-[10px]">
            <span>Kimberley Process</span>
            <span>RJC Certified</span>
            <span>Au750 · Pt950</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
