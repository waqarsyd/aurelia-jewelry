'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  formatUSD,
  GEMSTONES,
  generateSKU,
  getProductBySlug,
  METALS,
} from '@/data/products';

export function WishlistDrawer() {
  const isOpen = useStore((s) => s.isWishlistOpen);
  const wishlist = useStore((s) => s.wishlist);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);
  const removeFromWishlist = useStore((s) => s.removeFromWishlist);
  const addToCart = useStore((s) => s.addToCart);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#11100E] border-l border-[rgba(245,240,230,0.12)] flex flex-col"
            aria-label="Saved Designs"
          >
            <div className="px-7 py-6 border-b border-[rgba(245,240,230,0.1)] flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-[10px]">Curated Archive</p>
                <h2 className="font-display text-2xl text-[#F5F0E6] mt-1">
                  Saved Designs ({wishlist.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="p-2 text-[#C8C0B2] hover:text-[#F5F0E6]"
                aria-label="Close saved designs"
              >
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
              {wishlist.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-display text-2xl text-[#F5F0E6] mb-2">No saved designs yet</p>
                  <p className="text-sm text-[#8C8476] max-w-xs">
                    Tap the heart icon on any collection piece or bespoke 3D configuration to keep it here.
                  </p>
                </div>
              ) : (
                wishlist.map((item) => {
                  const product = getProductBySlug(item.slug);
                  return (
                    <div
                      key={item.wishlistId}
                      className="pb-5 border-b border-[rgba(245,240,230,0.08)] flex gap-4"
                    >
                      <Link
                        href={`/configure/${item.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="h-24 w-20 shrink-0 bg-[#181613] overflow-hidden border border-[rgba(245,240,230,0.08)]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/configure/${item.slug}`}
                            onClick={() => setWishlistOpen(false)}
                            className="font-display text-lg text-[#F5F0E6] hover:text-[#C9A86A] transition-colors truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(item.wishlistId)}
                            className="text-[#8C8476] hover:text-[#F5F0E6]"
                            aria-label={`Remove ${item.name} from saved`}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.3} />
                          </button>
                        </div>
                        <p className="text-xs text-[#8C8476] mt-1">
                          {METALS[item.metal].shortName} · {item.carat.toFixed(2)}ct{' '}
                          {GEMSTONES[item.gemstone].name.replace('Natural ', '')}
                        </p>
                        {item.engraving && (
                          <p className="text-[11px] italic text-[#E2C893] mt-0.5 truncate">
                            &ldquo;{item.engraving}&rdquo;
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className="font-display text-xl text-[#F5F0E6] tabular-nums">
                            {formatUSD(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!product) return;
                              addToCart({
                                sku: generateSKU(product, {
                                  productId: item.productId,
                                  slug: item.slug,
                                  metal: item.metal,
                                  gemstone: item.gemstone,
                                  shape: item.shape,
                                  carat: item.carat,
                                  setting: item.setting,
                                  size: item.size,
                                  engraving: item.engraving,
                                }),
                                productId: item.productId,
                                slug: item.slug,
                                name: item.name,
                                image: item.image,
                                category: product.category,
                                metal: item.metal,
                                gemstone: item.gemstone,
                                shape: item.shape,
                                carat: item.carat,
                                setting: item.setting,
                                size: item.size,
                                engraving: item.engraving,
                                unitPrice: item.price,
                              });
                              setWishlistOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 border border-[#C9A86A]/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            Move to Bag
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
