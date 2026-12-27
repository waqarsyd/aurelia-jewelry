"use client";

import { useEffect, useRef, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

let locks = 0;
let previousOverflow = "";

export function Overlay({ title, close, children, variant = "drawer" }: {
  title: string; close: () => void; children: ReactNode; variant?: "drawer" | "modal" | "detail";
}) {
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (locks++ === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    panel.current?.focus({ preventScroll: true });
    return () => {
      if (--locks === 0) document.body.style.overflow = previousOverflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  function handleKeys(event: React.KeyboardEvent) {
    if (event.key === "Escape") { event.stopPropagation(); close(); }
    if (event.key !== "Tab") return;
    const items = [...(panel.current?.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, [tabindex='0']") ?? [])]
      .filter((item) => !item.hasAttribute("disabled") && item.getClientRects().length);
    if (!items.length) { event.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) {
      event.preventDefault(); first.focus();
    }
  }

  if (typeof document === "undefined") return null;
  const from = variant === "drawer" ? { x: "100%" } : { y: 14, scale: .985, opacity: 0 };
  const to = variant === "drawer" ? { x: 0 } : { y: 0, scale: 1, opacity: 1 };
  const transition = { duration: reduced ? 0 : .26, ease: [0.22, 1, 0.36, 1] as const };

  return createPortal(
    <motion.div className={`overlay overlay--${variant}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}>
      <div className="overlay-scrim" onClick={close} aria-hidden="true" />
      <motion.section className="overlay-panel" role="dialog" data-lenis-prevent aria-modal="true" aria-labelledby={titleId} ref={panel} tabIndex={-1}
        onKeyDown={handleKeys} initial={from} animate={to} exit={from} transition={transition}>
        <header className="overlay-header">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-button" aria-label="Close dialog" onClick={close}><X size={21} strokeWidth={1.5} /></button>
        </header>
        {children}
      </motion.section>
    </motion.div>, document.body,
  );
}
