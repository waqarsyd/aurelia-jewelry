'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CUT_SHAPES, formatUSD, GEMSTONES, METALS, SETTINGS } from '@/data/products';

export function CartDrawer() {
  const isOpen = useStore((s) => s.isCartOpen);
  const cart = useStore((s) => s.cart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setCheckoutOpen = useStore((s) => s.setCheckoutOpen);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#11100E] border-l border-[rgba(245,240,230,0.12)] flex flex-col"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="px-7 py-6 border-b border-[rgba(245,240,230,0.1)] flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-[10px]">Private Atelier Bag</p>
                <h2 className="font-display text-2xl text-[#F5F0E6] mt-1">
                  Your Selection ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 text-[#C8C0B2] hover:text-[#F5F0E6] transition-colors"
                aria-label="Close shopping bag"
              >
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="h-12 w-12 rounded-full border border-[rgba(201,168,106,0.28)] flex items-center justify-center mb-5">
                    <span className="text-[#C9A86A] text-lg">◇</span>
                  </div>
                  <p className="font-display text-2xl text-[#F5F0E6] mb-2">Your bag is empty</p>
                  <p className="text-sm text-[#8C8476] max-w-xs mb-8">
                    Explore our curated fine jewelry collections or craft a bespoke piece in the 3D Atelier.
                  </p>
                  <Link
                    href="/catalog"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center justify-center border border-[#C9A86A] px-7 py-3 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="pb-6 border-b border-[rgba(245,240,230,0.08)] flex gap-4"
                  >
                    <Link
                      href={`/configure/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#181613] border border-[rgba(245,240,230,0.08)]"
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
                          onClick={() => setCartOpen(false)}
                          className="font-display text-lg text-[#F5F0E6] leading-snug hover:text-[#C9A86A] transition-colors truncate"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartId)}
                          className="text-[#8C8476] hover:text-[#F5F0E6] p-0.5 shrink-0"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.3} />
                        </button>
                      </div>

                      <p className="text-[10px] tracking-[0.14em] uppercase text-[#C9A86A] mt-0.5 font-mono">
                        {item.sku}
                      </p>

                      {/* Structured Configuration Specs */}
                      <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[#8C8476]">
                        <div>
                          <dt className="sr-only">Metal</dt>
                          <dd className="flex items-center gap-1.5 text-[#C8C0B2]">
                            <span
                              className="h-2 w-2 rounded-full border border-white/20 shrink-0"
                              style={{ backgroundColor: METALS[item.metal].swatchHex }}
                            />
                            {METALS[item.metal].shortName}
                          </dd>
                        </div>
                        <div>
                          <dt className="sr-only">Gemstone</dt>
                          <dd className="truncate">
                            {item.carat.toFixed(2)}ct {GEMSTONES[item.gemstone].name.replace('Natural ', '')}
                          </dd>
                        </div>
                        <div className="truncate">{CUT_SHAPES[item.shape].name}</div>
                        <div className="truncate">{SETTINGS[item.setting].name}</div>
                        <div>Size: {item.size}</div>
                        {item.engraving.trim() && (
                          <div className="col-span-2 text-[#E2C893] italic truncate">
                            Engraving: &ldquo;{item.engraving.trim()}&rdquo;
                          </div>
                        )}
                      </dl>

                      {/* Qty & Price */}
                      <div className="mt-3.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[rgba(245,240,230,0.14)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, -1)}
                            className="p-1.5 text-[#C8C0B2] hover:text-[#F5F0E6] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-xs tabular-nums text-[#F5F0E6]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, 1)}
                            className="p-1.5 text-[#C8C0B2] hover:text-[#F5F0E6] transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="font-display text-xl text-[#F5F0E6] tabular-nums">
                          {formatUSD(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="px-7 py-6 border-t border-[rgba(245,240,230,0.1)] bg-[#0E0D0B] space-y-4">
                <div className="flex items-center justify-between text-xs text-[#8C8476]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#C9A86A]" />
                    Insured Armored Courier
                  </span>
                  <span className="text-[#C9A86A] uppercase tracking-[0.16em]">Complimentary</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#C8C0B2]">
                    Estimated Total
                  </span>
                  <span className="font-display text-3xl text-[#F5F0E6] tabular-nums">
                    {formatUSD(subtotal)}
                  </span>
                </div>
                <button
                  type="button"
                  id="cart-checkout-btn"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full bg-[#C9A86A] text-[#0B0A09] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#E2C893] transition-colors"
                >
                  Proceed to Private Checkout
                </button>
                <p className="text-[10px] text-center text-[#8C8476]">
                  Includes GIA/IGI dossier, hallmark certificate &amp; 30-day complimentary resizing.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
