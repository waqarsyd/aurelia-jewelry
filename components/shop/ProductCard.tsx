'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Box } from 'lucide-react';
import {
  calculatePrice,
  formatUSD,
  GEMSTONES,
  METALS,
  type JewelryProduct,
  type MetalId,
} from '@/data/products';
import { useIsClient } from '@/components/ui/useIsClient';
import { useStore } from '@/store/useStore';

interface ProductCardProps {
  product: JewelryProduct;
  selectedMetalOverride?: MetalId;
}

export function ProductCard({ product, selectedMetalOverride }: ProductCardProps) {
  const [localMetal, setLocalMetal] = useState<{ override?: MetalId; value: MetalId } | null>(
    null
  );
  const mounted = useIsClient();

  const previewMetal: MetalId =
    localMetal && localMetal.override === selectedMetalOverride
      ? localMetal.value
      : selectedMetalOverride ?? product.defaultMetal;

  const setPreviewMetal = (mId: MetalId) => {
    setLocalMetal({ override: selectedMetalOverride, value: mId });
  };

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const price = calculatePrice(product, {
    productId: product.id,
    slug: product.slug,
    metal: previewMetal,
    gemstone: product.defaultGemstone,
    shape: product.defaultShape,
    carat: product.defaultCarat,
    setting: product.defaultSetting,
    size: product.defaultSize,
    engraving: '',
  }).total;

  const isSaved =
    mounted &&
    wishlist.some(
      (w) => w.productId === product.id && w.metal === previewMetal
    );

  // Subtle alloy tint overlay when switching metal swatch on studio card photo
  const tintMap: Record<MetalId, string> = {
    'yellow-gold': 'rgba(201,168,106,0.06)',
    'rose-gold': 'rgba(217,158,134,0.12)',
    'white-gold': 'rgba(220,224,230,0.08)',
    platinum: 'rgba(200,206,216,0.10)',
  };

  return (
    <article className="group flex flex-col bg-[#12110F] border border-[rgba(245,240,230,0.08)] hover:border-[rgba(201,168,106,0.34)] transition-colors duration-500">
      {/* Studio Image Stage */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0E0D0B]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            style={{ objectPosition: product.imagePosition || 'center center' }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            loading="lazy"
          />
          <div
            className="pointer-events-none absolute inset-0 transition-colors duration-500 mix-blend-color"
            style={{
              backgroundColor:
                previewMetal !== product.defaultMetal ? tintMap[previewMetal] : 'transparent',
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09]/70 via-transparent to-transparent" />
        </Link>

        {/* Subtle Top Metadata */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between pointer-events-none">
          {product.badge ? (
            <span className="bg-[#0B0A09]/75 backdrop-blur-sm border border-[rgba(201,168,106,0.35)] px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-[#E2C893]">
              {product.badge}
            </span>
          ) : (
            <span className="bg-[#0B0A09]/70 backdrop-blur-sm px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#C8C0B2]">
              {product.certification}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.image,
                metal: previewMetal,
                gemstone: product.defaultGemstone,
                shape: product.defaultShape,
                carat: product.defaultCarat,
                setting: product.defaultSetting,
                size: product.defaultSize,
                engraving: '',
                price,
              });
            }}
            aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            className="pointer-events-auto h-8 w-8 rounded-full bg-[#0B0A09]/70 backdrop-blur-sm border border-[rgba(245,240,230,0.14)] flex items-center justify-center text-[#F5F0E6] hover:border-[#C9A86A] hover:text-[#C9A86A] transition-colors"
          >
            <Heart
              className="h-3.5 w-3.5"
              strokeWidth={1.4}
              fill={isSaved ? '#C9A86A' : 'none'}
              color={isSaved ? '#C9A86A' : 'currentColor'}
            />
          </button>
        </div>

        {/* Hover CTA */}
        <div className="absolute inset-x-4 bottom-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <Link
            href={`/product/${product.slug}`}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0B0A09]/88 backdrop-blur-md border border-[#C9A86A]/70 py-2.5 text-[10px] uppercase tracking-[0.22em] text-[#F5F0E6] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
          >
            <Box className="h-3.5 w-3.5" strokeWidth={1.4} />
            Customize in 3D
          </Link>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C8476]">
            {product.collection}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="block mt-1 font-display text-[22px] leading-tight text-[#F5F0E6] group-hover:text-[#E2C893] transition-colors"
          >
            {product.name}
          </Link>
          <p className="mt-1.5 text-xs text-[#8C8476]">
            {product.defaultCarat.toFixed(2)}ct {GEMSTONES[product.defaultGemstone].name.replace('Natural ', '')} ·{' '}
            {METALS[previewMetal].shortName}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[rgba(245,240,230,0.08)]">
          {/* Interactive Metal Swatches */}
          <div className="flex items-center gap-2" role="group" aria-label={`Metal options for ${product.name}`}>
            {(Object.keys(METALS) as MetalId[]).map((mId) => (
              <button
                key={mId}
                type="button"
                onClick={() => setPreviewMetal(mId)}
                title={METALS[mId].name}
                aria-label={`Preview in ${METALS[mId].name}`}
                className={`h-4 w-4 rounded-full transition-transform ${
                  previewMetal === mId
                    ? 'ring-1 ring-[#C9A86A] ring-offset-2 ring-offset-[#12110F] scale-105'
                    : 'opacity-70 hover:opacity-100'
                }`}
                style={{ background: METALS[mId].swatchGradient }}
              />
            ))}
          </div>

          <span className="font-display text-xl text-[#F5F0E6] tabular-nums">
            From {formatUSD(price)}
          </span>
        </div>
      </div>
    </article>
  );
}
