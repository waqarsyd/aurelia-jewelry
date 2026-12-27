import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Gem, RefreshCw, ShieldCheck } from 'lucide-react';
import { HeroShowcase } from '@/components/shop/HeroShowcase';
import { ExplodedShowcase } from '@/components/shop/ExplodedShowcase';
import { ProductCard } from '@/components/shop/ProductCard';
import { PRODUCTS } from '@/data/products';

const COLLECTION_PILLARS = [
  {
    title: 'Rings',
    subtitle: 'Cathedral, Halo & Trilogy Solitaires',
    image: '/images/ring.jpg',
    href: '/collections?category=rings',
  },
  {
    title: 'Necklaces',
    subtitle: 'Step-Cut Pendants & Floating Drops',
    image: '/images/necklace.jpg',
    href: '/collections?category=necklaces',
  },
  {
    title: 'Earrings',
    subtitle: 'Architectural Evening Chandeliers',
    image: '/images/earrings.jpg',
    href: '/collections?category=earrings',
  },
  {
    title: 'Bracelets',
    subtitle: 'Emerald Cuffs & Tennis Ribbons',
    image: '/images/bracelet.jpg',
    href: '/collections?category=bracelets',
  },
];

const TRUST_PILLARS = [
  {
    icon: Award,
    title: 'GIA & IGI Certified',
    detail: 'Every center stone above 0.50 ct is accompanied by an independent laboratory dossier and microscopic laser inscription.',
  },
  {
    icon: ShieldCheck,
    title: 'Au750 & Pt950 Hallmarked',
    detail: 'Assay-verified recycled 18K gold and platinum 950 alloyed in-house for heirloom density and mirror finish.',
  },
  {
    icon: Gem,
    title: 'Traceable Provenance',
    detail: 'Conflict-free natural diamonds and unheated colored stones strictly compliant with Kimberley Process standards.',
  },
  {
    icon: RefreshCw,
    title: 'Lifetime Atelier Care',
    detail: 'Complimentary annual prong inspection, ultrasonic restoration, rhodium refresh, and 30-day bespoke resizing.',
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.featured);

  return (
    <div className="bg-[#0B0A09]">
      {/* 1. Full-Bleed Live 3D Hero */}
      <HeroShowcase />

      {/* 2. Scroll-Driven Exploded 3D Ring Architecture */}
      <ExplodedShowcase />

      {/* 3. Collection Pillars */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="editorial-kicker mb-3">The Maison Wardrobe</p>
            <h2 className="font-display text-4xl md:text-5xl font-light text-[#F5F0E6] tracking-[-0.015em]">
              Four Signature Disciplines
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] hover:text-[#E2C893] transition-colors"
          >
            View All 10 Creations
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {COLLECTION_PILLARS.map((pillar) => (
            <Link
              key={pillar.title}
              href={pillar.href}
              className="group relative aspect-[3/4] overflow-hidden bg-[#12110F] border border-[rgba(245,240,230,0.08)]"
            >
              <img
                src={pillar.image}
                alt={pillar.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/20 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 space-y-1.5">
                <h3 className="font-display text-3xl text-[#F5F0E6] group-hover:text-[#E2C893] transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#C8C0B2]">{pillar.subtitle}</p>
                <span className="inline-flex items-center gap-2 pt-2 text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  Discover
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="luxury-divider mx-auto max-w-[1440px]" />

      {/* 3. Featured Creations */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 py-24 md:py-32">
        <div className="text-center max-w-xl mx-auto mb-16">
          <p className="editorial-kicker mb-3">Iconic Pieces</p>
          <h2 className="font-display text-4xl md:text-5xl font-light text-[#F5F0E6] tracking-[-0.015em]">
            Crafted for the 3D Atelier
          </h2>
          <p className="mt-4 text-sm text-[#C8C0B2] leading-relaxed">
            Preview precious metals inline or open any creation in full 360-degree interactive 3D
            to tailor gemstone cut, carat weight, lighting mood, and inside-band engraving.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Savoir-Faire Editorial Split */}
      <section
        id="savoir-faire"
        className="bg-[#11100E] border-y border-[rgba(245,240,230,0.08)]"
      >
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[580px] overflow-hidden">
            <img
              src="/images/atelier.jpg"
              alt="Aurelia Parisian Jewelry Atelier Workbench"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#11100E]/75 hidden lg:block" />
          </div>

          <div className="lg:col-span-5 px-8 md:px-14 py-16 md:py-24 flex flex-col justify-center">
            <p className="editorial-kicker mb-5">Savoir-Faire</p>
            <h2 className="font-display text-4xl md:text-5xl font-light text-[#F5F0E6] leading-[1.08] tracking-[-0.015em]">
              Engineered to a <span className="italic text-[#E2C893]">Tenth</span> of a Millimeter
            </h2>
            <p className="mt-6 text-sm md:text-[15px] text-[#C8C0B2] leading-[1.8]">
              From initial rough stone curation to hand-burnished talon prongs, each Aurelia
              creation spends forty hours at the bench. Our rule-based 3D atelier translates
              decades of master-setter expertise directly into your browser—ensuring every stone
              and gallery pairing is structurally timeless.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-8 pt-8 border-t border-[rgba(245,240,230,0.1)]">
              <div>
                <p className="font-display text-4xl text-[#E2C893]">40+</p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C8476] mt-1">
                  Bench Hours Per Piece
                </p>
              </div>
              <div>
                <p className="font-display text-4xl text-[#E2C893]">100%</p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C8476] mt-1">
                  GIA / IGI Certified
                </p>
              </div>
            </div>
            <div className="mt-10">
              <Link
                href="/configure/celeste-cathedral-solitaire"
                className="inline-flex items-center gap-2.5 border border-[#C9A86A] px-7 py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
              >
                Design Your Piece
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Trust, Certification & Provenance */}
      <section
        id="certifications"
        className="mx-auto max-w-[1440px] px-6 md:px-10 py-24 md:py-32"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="space-y-4 pt-6 border-t border-[rgba(245,240,230,0.12)]"
              >
                <Icon className="h-5 w-5 text-[#C9A86A]" strokeWidth={1.3} />
                <h3 className="font-display text-2xl text-[#F5F0E6]">{item.title}</h3>
                <p className="text-sm text-[#8C8476] leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
