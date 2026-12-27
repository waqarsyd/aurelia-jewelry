'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandMark } from '@/components/ui/BrandMark';
import { useIsClient } from '@/components/ui/useIsClient';
import { useStore } from '@/store/useStore';

const NAV_LINKS = [
  { href: '/collections', label: 'Collections' },
  { href: '/product/celeste-cathedral-solitaire', label: '3D Atelier' },
  { href: '/#savoir-faire', label: 'Savoir-Faire' },
  { href: '/#certifications', label: 'Certifications' },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useIsClient();

  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cartCount = mounted ? cart.reduce((sum, i) => sum + i.quantity, 0) : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          scrolled || pathname !== '/'
            ? 'bg-[#0B0A09]/92 backdrop-blur-md border-b border-[rgba(245,240,230,0.09)]'
            : 'bg-gradient-to-b from-[#0B0A09]/85 via-[#0B0A09]/35 to-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 h-20 flex items-center justify-between">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#F5F0E6]/80 hover:text-[#C9A86A] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.3} />
            </button>

            <Link
              href="/"
              className="flex items-center gap-3 text-[#F5F0E6] hover:text-[#E2C893] transition-colors group"
            >
              <BrandMark className="h-6 w-6 text-[#C9A86A] transition-transform duration-500 group-hover:rotate-45" />
              <div className="flex flex-col leading-none">
                <span className="font-display text-xl md:text-2xl tracking-[0.22em] uppercase font-normal">
                  Aurelia
                </span>
                <span className="text-[9px] tracking-[0.34em] uppercase text-[#C8C0B2] mt-0.5">
                  Fine Jewelry
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-10" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active =
                (link.href === '/collections' &&
                  (pathname.startsWith('/collections') || pathname.startsWith('/catalog'))) ||
                (link.href.startsWith('/product/') &&
                  (pathname.startsWith('/product/') || pathname.startsWith('/configure/')));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-[11px] uppercase tracking-[0.22em] transition-colors py-2 ${
                    active ? 'text-[#C9A86A]' : 'text-[#C8C0B2] hover:text-[#F5F0E6]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 inset-x-0 h-[1px] bg-[#C9A86A]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Wishlist & Shopping Bag */}
          <div className="flex items-center gap-4 md:gap-6">
            <button
              type="button"
              id="nav-wishlist-btn"
              onClick={() => setWishlistOpen(true)}
              className="relative flex items-center gap-2 text-[#C8C0B2] hover:text-[#F5F0E6] transition-colors p-1.5"
              aria-label={`Saved designs (${wishlistCount})`}
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.3} />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em]">Saved</span>
              {wishlistCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A86A] px-1 text-[9px] font-semibold text-[#0B0A09]">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              id="nav-cart-btn"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 text-[#F5F0E6] hover:text-[#C9A86A] transition-colors p-1.5"
              aria-label={`Shopping bag (${cartCount})`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.3} />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em]">Bag</span>
              {cartCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A86A] px-1 text-[9px] font-semibold text-[#0B0A09]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-[#131210] border-r border-[rgba(245,240,230,0.1)] p-8 flex flex-col justify-between lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-12">
                  <span className="font-display text-2xl tracking-[0.22em] uppercase text-[#F5F0E6]">
                    Aurelia
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 text-[#C8C0B2] hover:text-[#F5F0E6]"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" strokeWidth={1.3} />
                  </button>
                </div>
                <nav className="flex flex-col gap-6">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="font-display text-3xl text-[#F5F0E6] hover:text-[#C9A86A] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
              <div className="pt-8 border-t border-[rgba(245,240,230,0.1)] text-xs text-[#8C8476] space-y-1">
                <p className="uppercase tracking-[0.2em] text-[#C9A86A] text-[10px]">Private Salon</p>
                <p>18 Place Vendôme · Paris</p>
                <p>Fifth Avenue · New York</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
