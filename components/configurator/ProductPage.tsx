import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "../shop/SiteHeader";
import type { Configuration, Product } from "../../data/products";
import { Configurator } from "./Configurator";

export function ProductPage({ product, seed, initialExplode }: { product: Product; seed?: Partial<Configuration>; initialExplode?: boolean }) {
  return <>
    <a href="#product-design" className="skip-link">Skip to product</a>
    <SiteHeader />
    <main id="product-design" className="flagship-product section-shell">
      <nav className="product-trail" aria-label="Product navigation">
        <Link href="/collections"><ArrowLeft size={15} strokeWidth={1.4} /> Collections</Link>
        <Link href="/">The Solitaire Study <ArrowUpRight size={15} strokeWidth={1.4} /></Link>
      </nav>
      <Configurator product={product} seed={seed} initialExplode={initialExplode} />
    </main>
    <SiteFooter />
  </>;
}
