"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BadgeCheck, Gem, ShieldCheck, Truck } from "lucide-react";
import { productHref, type Category } from "../../data/products";
import { Catalog } from "./Catalog";
import { makeDesign } from "./design";
import { Overlay } from "./Overlay";
import { SearchPanel } from "./Panels";
import { SiteFooter, SiteHeader } from "./SiteHeader";
import { useShop } from "./ShopProvider";

const information = {
  "Our story": "Aurelia Fine Jewelry is built around the idea that a piece should mean something to the person who wears it. Our collection gives you a place to start, with room to choose the metal, stone, and details that make it yours.",
  Certification: "Aurelia supports GIA and IGI documentation for eligible gemstones. Certificate numbers, provenance, and metal hallmarks are confirmed for individually fulfilled pieces. This example catalog has no assigned lab reports.",
  Shipping: "Complimentary insured shipping is the fulfillment option shown in this sample storefront. The mock inquiry does not place an order or arrange a shipment.",
  "Jewelry care": "Keep your jewelry in a soft, separate pouch. Wipe with a clean cloth after wear, remove pieces before exercise or swimming, and keep emeralds away from solvents, steam, and ultrasonic cleaners.",
} as const;

const trust = [
  { icon: Gem, title: "Responsibly Sourced", note: "Thoughtful materials", info: "Our story" },
  { icon: BadgeCheck, title: "GIA & IGI Certification", note: "Independent grading", info: "Certification" },
  { icon: Truck, title: "Complimentary Shipping", note: "Insured delivery", info: "Shipping" },
  { icon: ShieldCheck, title: "Lifetime Care", note: "Made to be kept", info: "Jewelry care" },
] as const;

type Panel = "search" | keyof typeof information;

export function Storefront({ initialCategory = "All Jewelry" }: { initialCategory?: Category | "All Jewelry" }) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [category, setCategory] = useState<Category | "All Jewelry">(initialCategory);
  const { wishlist, toggleSave } = useShop();

  return <>
    <a href="#collections" className="skip-link">Skip to collection</a>
    <SiteHeader onSearch={() => setPanel("search")} />
    <main className="flagship-catalog">
      <Catalog category={category} setCategory={setCategory} onSave={(product, config) => toggleSave(product, config)} isSaved={(product, config) => wishlist.some(({ id }) => id === makeDesign(product, config).id)} />
      <div className="catalog-study section-shell"><p>See how the Aurelia Solitaire comes together.</p><Link href="/" className="button button--outline-light">Explore the Solitaire Study</Link></div>
      <section className="trust-bar" aria-label="The Aurelia experience">
        <div className="trust-inner">
          {trust.map(({ icon: Icon, title, note, info }) => <button className="trust-item" key={title} onClick={() => setPanel(info)}>
            <Icon size={26} strokeWidth={1.25} /><span><strong>{title}</strong><small>{note}</small></span>
          </button>)}
        </div>
      </section>
    </main>
    <SiteFooter />
    <AnimatePresence>
      {panel && <Overlay title={panel === "search" ? "Search the collection" : panel} close={() => setPanel(null)} variant={panel === "search" ? "drawer" : "modal"}>
        {panel === "search" ? <SearchPanel onOpen={(product) => { setPanel(null); router.push(productHref(product)); }} />
          : <div className="info-content"><p>{information[panel]}</p></div>}
      </Overlay>}
    </AnimatePresence>
  </>;
}
