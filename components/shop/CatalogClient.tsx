'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  calculatePrice,
  formatUSD,
  GEMSTONES,
  METALS,
  PRODUCTS,
  type Category,
  type GemstoneId,
  type MetalId,
  type Occasion,
} from '@/data/products';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const CATEGORIES: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'rings', label: 'Rings' },
  { id: 'necklaces', label: 'Necklaces' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'bracelets', label: 'Bracelets' },
];

const OCCASIONS: { id: Occasion | 'all'; label: string }[] = [
  { id: 'all', label: 'All Occasions' },
  { id: 'engagement', label: 'Engagement' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'anniversary', label: 'Anniversary' },
  { id: 'gala', label: 'Gala' },
  { id: 'everyday', label: 'Everyday' },
];

export function CatalogClient({ initialCategory = 'all' }: { initialCategory?: string }) {
  const validInitialCategory: Category | 'all' =
    initialCategory === 'rings' ||
    initialCategory === 'necklaces' ||
    initialCategory === 'earrings' ||
    initialCategory === 'bracelets'
      ? initialCategory
      : 'all';

  const [category, setCategory] = useState<Category | 'all'>(validInitialCategory);
  const [metal, setMetal] = useState<MetalId | 'all'>('all');
  const [gemstone, setGemstone] = useState<GemstoneId | 'all'>('all');
  const [occasion, setOccasion] = useState<Occasion | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [sort, setSort] = useState<SortOption>('featured');
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const filteredProducts = useMemo(() => {
    const withPrice = PRODUCTS.map((product) => {
      const targetMetal = metal === 'all' ? product.defaultMetal : metal;
      const price = calculatePrice(product, {
        productId: product.id,
        slug: product.slug,
        metal: targetMetal,
        gemstone: gemstone === 'all' ? product.defaultGemstone : gemstone,
        shape: product.defaultShape,
        carat: product.defaultCarat,
        setting: product.defaultSetting,
        size: product.defaultSize,
        engraving: '',
      }).total;
      return { product, price };
    });

    const filtered = withPrice.filter(({ product, price }) => {
      if (category !== 'all' && product.category !== category) return false;
      if (gemstone !== 'all' && product.defaultGemstone !== gemstone) return false;
      if (occasion !== 'all' && !product.occasion.includes(occasion)) return false;
      if (price > maxPrice) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'name') return a.product.name.localeCompare(b.product.name);
      return Number(Boolean(b.product.featured)) - Number(Boolean(a.product.featured));
    });
  }, [category, metal, gemstone, occasion, maxPrice, sort]);

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) +
    (metal !== 'all' ? 1 : 0) +
    (gemstone !== 'all' ? 1 : 0) +
    (occasion !== 'all' ? 1 : 0) +
    (maxPrice < 25000 ? 1 : 0);

  const resetAll = () => {
    setCategory('all');
    setMetal('all');
    setGemstone('all');
    setOccasion('all');
    setMaxPrice(25000);
    setSort('featured');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-10 pt-32 pb-24">
      {/* Header */}
      <div className="max-w-2xl mb-12">
        <p className="editorial-kicker mb-4">Maison Collections</p>
        <h1 className="font-display text-5xl md:text-6xl font-light text-[#F5F0E6] tracking-[-0.015em] leading-[1.06]">
          Curated Fine Jewelry
        </h1>
        <p className="mt-4 text-sm md:text-base text-[#C8C0B2] leading-relaxed">
          Every piece may be tailored live in our 3D Atelier — switch precious alloys, explore
          certified gemstones, adjust carat weight, and preview custom inside-band engraving.
        </p>
      </div>

      {/* Category Tabs + Controls Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[rgba(245,240,230,0.1)]">
        <div className="flex items-center gap-6 overflow-x-auto pb-1 lg:pb-0">
          {CATEGORIES.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`relative whitespace-nowrap text-[11px] uppercase tracking-[0.22em] pb-2 transition-colors ${
                category === tab.id
                  ? 'text-[#C9A86A]'
                  : 'text-[#8C8476] hover:text-[#F5F0E6]'
              }`}
            >
              {tab.label}
              {category === tab.id && (
                <motion.span
                  layoutId="catalog-cat-line"
                  className="absolute bottom-0 inset-x-0 h-[1px] bg-[#C9A86A]"
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            id="toggle-filters-btn"
            onClick={() => setFiltersExpanded((v) => !v)}
            className={`inline-flex items-center gap-2 border px-4 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
              filtersExpanded || activeFilterCount > 0
                ? 'border-[#C9A86A] text-[#C9A86A]'
                : 'border-[rgba(245,240,230,0.16)] text-[#C8C0B2] hover:border-[#F5F0E6]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.4} />
            Refine{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>

          <select
            aria-label="Sort jewelry pieces"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="bg-[#131210] border border-[rgba(245,240,230,0.16)] px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E6] focus:outline-none focus:border-[#C9A86A]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Expandable Multi-Facet Filter Bar */}
      <AnimatePresence initial={false}>
        {filtersExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[rgba(245,240,230,0.1)]"
          >
            <div className="py-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
              {/* Metal */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  Precious Metal
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMetal('all')}
                    className={`px-3 py-1.5 text-[11px] border transition-colors ${
                      metal === 'all'
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                        : 'border-[rgba(245,240,230,0.12)] text-[#8C8476] hover:text-[#F5F0E6]'
                    }`}
                  >
                    All
                  </button>
                  {(Object.keys(METALS) as MetalId[]).map((mId) => (
                    <button
                      key={mId}
                      type="button"
                      onClick={() => setMetal(mId)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] border transition-colors ${
                        metal === mId
                          ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                          : 'border-[rgba(245,240,230,0.12)] text-[#8C8476] hover:text-[#F5F0E6]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: METALS[mId].swatchGradient }}
                      />
                      {METALS[mId].shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gemstone */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  Gemstone
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setGemstone('all')}
                    className={`px-3 py-1.5 text-[11px] border transition-colors ${
                      gemstone === 'all'
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                        : 'border-[rgba(245,240,230,0.12)] text-[#8C8476] hover:text-[#F5F0E6]'
                    }`}
                  >
                    All
                  </button>
                  {(Object.keys(GEMSTONES) as GemstoneId[]).map((gId) => (
                    <button
                      key={gId}
                      type="button"
                      onClick={() => setGemstone(gId)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] border transition-colors ${
                        gemstone === gId
                          ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                          : 'border-[rgba(245,240,230,0.12)] text-[#8C8476] hover:text-[#F5F0E6]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/25"
                        style={{ backgroundColor: GEMSTONES[gId].swatchHex }}
                      />
                      {GEMSTONES[gId].id[0].toUpperCase() + GEMSTONES[gId].id.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Occasion */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  Occasion
                </p>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setOccasion(occ.id)}
                      className={`px-3 py-1.5 text-[11px] border transition-colors ${
                        occasion === occ.id
                          ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                          : 'border-[rgba(245,240,230,0.12)] text-[#8C8476] hover:text-[#F5F0E6]'
                      }`}
                    >
                      {occ.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                    Max Investment
                  </p>
                  <span className="text-xs text-[#F5F0E6] tabular-nums">
                    {maxPrice >= 25000 ? 'No limit' : `Up to ${formatUSD(maxPrice)}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={6000}
                  max={25000}
                  step={1000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#C9A86A] cursor-pointer"
                  aria-label="Maximum price filter"
                />
                <div className="flex justify-between text-[10px] text-[#8C8476] tabular-nums">
                  <span>$6,000</span>
                  <span>$15,000</span>
                  <span>$25,000+</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Result Summary */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8C8476]">
        <span>Showing {filteredProducts.length} pieces</span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 text-[#C9A86A] hover:text-[#E2C893] uppercase tracking-[0.18em] text-[10px]"
          >
            <X className="h-3 w-3" />
            Clear all filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-24 text-center border border-[rgba(245,240,230,0.08)] bg-[#12110F]">
          <p className="font-display text-3xl text-[#F5F0E6] mb-3">
            No matching pieces found
          </p>
          <p className="text-sm text-[#8C8476] mb-8">
            Try expanding your price ceiling or switching gemstone filters.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="border border-[#C9A86A] px-7 py-3 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-7"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map(({ product }) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard
                  product={product}
                  selectedMetalOverride={metal === 'all' ? undefined : metal}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
