'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatUSD, GEMSTONES, METALS } from '@/data/products';

export function CheckoutModal() {
  const isOpen = useStore((s) => s.isCheckoutOpen);
  const cart = useStore((s) => s.cart);
  const setCheckoutOpen = useStore((s) => s.setCheckoutOpen);
  const clearCart = useStore((s) => s.clearCart);

  const [mode, setMode] = useState<'order' | 'concierge'>('order');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [salon, setSalon] = useState('Paris — 18 Place Vendôme');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `AUR-${Math.floor(100000 + Math.random() * 899999)}`;
    setSubmittedRef(ref);
    clearCart();
  };

  const handleClose = () => {
    setCheckoutOpen(false);
    setTimeout(() => setSubmittedRef(null), 350);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl bg-[#131210] border border-[rgba(245,240,230,0.14)] max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Private Client Checkout"
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-5 top-5 p-2 text-[#C8C0B2] hover:text-[#F5F0E6]"
              aria-label="Close checkout"
            >
              <X className="h-5 w-5" strokeWidth={1.3} />
            </button>

            {submittedRef ? (
              <div className="px-8 py-16 text-center space-y-5">
                <div className="mx-auto h-14 w-14 rounded-full border border-[#C9A86A]/50 flex items-center justify-center text-[#C9A86A]">
                  <CheckCircle2 className="h-7 w-7" strokeWidth={1.3} />
                </div>
                <p className="editorial-kicker text-[10px]">
                  {mode === 'order' ? 'Allocation Confirmed (Demo)' : 'Concierge Inquiry Received'}
                </p>
                <h2 className="font-display text-4xl text-[#F5F0E6]">
                  Thank You, {name.split(' ')[0] || 'Guest'}
                </h2>
                <p className="text-sm text-[#C8C0B2] max-w-md mx-auto leading-relaxed">
                  Your dossier reference is{' '}
                  <span className="font-mono text-[#E2C893] tracking-wider">{submittedRef}</span>. A
                  dedicated Aurelia gemologist will share wax-cast CAD proofs and stone macro videos
                  within 24 hours.
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="border border-[#C9A86A] px-8 py-3 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] hover:bg-[#C9A86A] hover:text-[#0B0A09] transition-colors"
                  >
                    Return to Maison
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-8 space-y-7">
                <div>
                  <p className="editorial-kicker text-[10px]">Private Client Services</p>
                  <h2 className="font-display text-3xl text-[#F5F0E6] mt-1">
                    Reserve Your Commission
                  </h2>
                  <p className="text-xs text-[#8C8476] mt-1.5">
                    Demo checkout flow — no live payment card is processed.
                  </p>
                </div>

                {/* Order vs Concierge toggle */}
                <div className="grid grid-cols-2 border border-[rgba(245,240,230,0.12)]">
                  {[
                    { id: 'order' as const, label: 'Direct Reservation' },
                    { id: 'concierge' as const, label: 'Salon Consultation' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMode(tab.id)}
                      className={`py-2.5 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                        mode === tab.id
                          ? 'bg-[#C9A86A] text-[#0B0A09] font-medium'
                          : 'text-[#C8C0B2] hover:text-[#F5F0E6]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Compact Order Summary */}
                <div className="bg-[#0E0D0B] border border-[rgba(245,240,230,0.08)] p-4 space-y-2.5">
                  {cart.map((item) => (
                    <div key={item.cartId} className="flex items-center justify-between text-xs gap-4">
                      <div className="min-w-0">
                        <p className="text-[#F5F0E6] truncate">
                          {item.quantity}× {item.name}
                        </p>
                        <p className="text-[11px] text-[#8C8476] truncate">
                          {METALS[item.metal].shortName} · {item.carat.toFixed(2)}ct{' '}
                          {GEMSTONES[item.gemstone].name.replace('Natural ', '')} · Size {item.size}
                          {item.engraving ? ` · "${item.engraving}"` : ''}
                        </p>
                      </div>
                      <span className="text-[#F5F0E6] font-medium tabular-nums shrink-0">
                        {formatUSD(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2.5 mt-2 border-t border-[rgba(245,240,230,0.08)] flex justify-between items-baseline">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C8476]">
                      Total Estimated Investment
                    </span>
                    <span className="font-display text-2xl text-[#E2C893] tabular-nums">
                      {formatUSD(subtotal)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2]">
                      Full Name *
                    </span>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Camille Laurent"
                      className="w-full bg-[#0B0A09] border border-[rgba(245,240,230,0.14)] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#5F594F] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2]">
                      Email Address *
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="camille@example.com"
                      className="w-full bg-[#0B0A09] border border-[rgba(245,240,230,0.14)] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#5F594F] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2]">
                      Telephone
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+33 1 42 68 55 00"
                      className="w-full bg-[#0B0A09] border border-[rgba(245,240,230,0.14)] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#5F594F] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2]">
                      Preferred Salon
                    </span>
                    <select
                      value={salon}
                      onChange={(e) => setSalon(e.target.value)}
                      className="w-full bg-[#0B0A09] border border-[rgba(245,240,230,0.14)] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:outline-none focus:border-[#C9A86A]"
                    >
                      <option>Paris — 18 Place Vendôme</option>
                      <option>New York — 712 Fifth Avenue</option>
                      <option>Mumbai — Kala Ghoda Precinct</option>
                      <option>Virtual Gemologist Session</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2]">
                    Occasion or Delivery Note (Optional)
                  </span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gift presentation date, ring box monogram, or stone inspection preference..."
                    className="w-full bg-[#0B0A09] border border-[rgba(245,240,230,0.14)] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#5F594F] focus:outline-none focus:border-[#C9A86A] resize-none"
                  />
                </label>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4 text-[11px] text-[#8C8476]">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#C9A86A]" />
                      Encrypted Dossier
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#C9A86A]" />
                      Insured Courier
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#C9A86A] text-[#0B0A09] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#E2C893] transition-colors"
                  >
                    {mode === 'order' ? 'Confirm Reservation' : 'Request Consultation'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
