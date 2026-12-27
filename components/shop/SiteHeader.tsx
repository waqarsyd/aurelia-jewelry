"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Gem, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { categories, productHref, solitaire } from "../../data/products";
import { useShop } from "./ShopProvider";

export function Brand() {
  return <>
    <Gem size={26} strokeWidth={1.08} aria-hidden="true" />
    <span>AURELIA<small>FINE JEWELRY</small></span>
  </>;
}

export function SiteHeader({ landing, onSearch }: {
  landing?: { prologue: () => void; precision: () => void; atelier: () => void };
  onSearch?: () => void;
}) {
  const { count, openDrawer } = useShop();
  const pathname = usePathname();
  return <header className={`story-header${landing ? "" : " flagship-header"}`}>
    <Link className="story-brand" href="/" aria-label="Aurelia Fine Jewelry home" onClick={(event) => {
      if (!landing || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      landing.prologue();
    }}><Brand /></Link>
    <nav aria-label="Main navigation" className="story-top-nav">
      {landing ? <>
        <button onClick={landing.prologue}>The Experience</button>
        <button onClick={landing.precision}>Craftsmanship</button>
        <button onClick={landing.atelier}>The Atelier</button>
      </> : <>
        <Link href="/">The Experience</Link>
        <Link href="/collections" aria-current={pathname === "/collections" ? "page" : undefined}>Collections</Link>
        <Link href={productHref(solitaire)} aria-current={pathname === productHref(solitaire) ? "page" : undefined}>Full Customizer</Link>
      </>}
    </nav>
    <div className="story-header-actions">
      <Link href="/collections" className={landing ? "flagship-route-link" : "mobile-route-link"}>Collections <ArrowUpRight size={13} strokeWidth={1.35} /></Link>
      {landing && <Link href={productHref(solitaire)} className="flagship-route-link flagship-customizer" aria-label="Full Customizer"><span className="flagship-full-label">Full Customizer</span><span className="flagship-short-label">Customize</span> <ArrowUpRight size={13} strokeWidth={1.35} /></Link>}
      {onSearch && <button className="icon-button" onClick={onSearch} aria-label="Search"><Search size={18} strokeWidth={1.5} /></button>}
      <button className="icon-button flagship-heart" onClick={() => openDrawer("wishlist")} aria-label="Saved designs"><Heart size={19} strokeWidth={1.4} /></button>
      <details className="maison-menu">
        <summary aria-label="Explore Aurelia" title="Explore Aurelia"><Menu size={19} strokeWidth={1.4} /></summary>
        <nav aria-label="Atelier navigation">
          <Link href="/catalog">All collections</Link>
          <Link href={productHref(solitaire)}>Solitaire customizer</Link>
          <Link href="/configure/celeste-cathedral-solitaire">Céleste 3D Atelier</Link>
          <Link href="/#savoir-faire">Savoir-faire</Link>
          <Link href="/#certifications">Certifications</Link>
        </nav>
      </details>
      <button className="story-bag-button" onClick={() => openDrawer("bag")} aria-label={`Shopping bag, ${count} items`}><ShoppingBag size={19} strokeWidth={1.4} /><span>{count}</span></button>
    </div>
  </header>;
}

export function SiteFooter() {
  return <footer className="flagship-footer section-shell">
    <Link href="/" className="story-brand" aria-label="Aurelia Fine Jewelry home"><Brand /></Link>
    <nav aria-label="Footer navigation">
      <Link href="/">The Experience</Link>
      <Link href="/collections">Collections</Link>
      <Link href={productHref(solitaire)}>Full Customizer</Link>
      <Link href="/#savoir-faire">Savoir-faire</Link>
      <Link href="/#certifications">Certifications</Link>
      {categories.map((category) => <Link key={category} href={`/catalog?category=${category.toLowerCase()}`}>{category}</Link>)}
    </nav>
  </footer>;
}
