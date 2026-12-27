"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Gem, RotateCcw, ShieldCheck } from "lucide-react";
import { categories, productHref, products, solitaire } from "../../data/products";
import { ProductCard } from "../shop/Catalog";
import { makeDesign } from "../shop/design";
import { SiteFooter } from "../shop/SiteHeader";
import { useShop } from "../shop/ShopProvider";

const portraits = [
  ["ring.jpg", "Cathedral, halo and trilogy rings"],
  ["necklace.jpg", "Step-cut pendants and floating drops"],
  ["earrings.jpg", "Sculptural drops and diamond hoops"],
  ["bracelet.jpg", "Emerald cuffs and tennis bracelets"],
];
const pillars = [
  { icon: BadgeCheck, title: "Gemological documentation", detail: "The atelier supports independent GIA and IGI reports. The final dossier and any girdle inscription are confirmed for the individual stone." },
  { icon: ShieldCheck, title: "Precious metal hallmarks", detail: "Au750 identifies 18K gold and Pt950 identifies platinum with 95% purity. Check the hallmark on the piece’s specification." },
  { icon: Gem, title: "Traceable provenance", detail: "Ask the atelier for the stone’s origin, treatment disclosure and sourcing documentation when reviewing a commission." },
  { icon: RotateCcw, title: "Atelier care", detail: "The atelier can discuss setting inspections, metal restoration and fit adjustments according to the piece." },
];

export function MaisonSections() {
  const { toggleSave, wishlist } = useShop();
  const featured = products.filter((product) => product.maison?.featured);
  return <div className="maison-library">
    <section className="section-shell maison-section">
      <div className="maison-section-heading">
        <div><p className="eyebrow">THE MAISON COLLECTIONS</p><h2>Four signature disciplines.</h2></div>
        <Link className="text-button" href="/collections">View all {products.length} pieces <ArrowUpRight size={16} /></Link>
      </div>
      <div className="maison-category-grid">
        {categories.map((category, index) => <Link href={`/collections?category=${category.toLowerCase()}`} key={category}>
          <Image src={`/reference/images/${portraits[index][0]}`} alt="" fill sizes="(max-width: 760px) 45vw, 23vw" />
          <span><strong>{category} <ArrowUpRight size={16} /></strong><small>{portraits[index][1]}</small></span>
        </Link>)}
      </div>
    </section>
    <section className="section-shell maison-section" id="anatomy">
      <div className="maison-section-heading"><div><p className="eyebrow">THE 3D ATELIER</p><h2>Featured creations.</h2></div>
        <Link className="text-button" href="/product/lumiere-pave-halo-ring?explode=1">Inspect the Pavé Halo <ArrowUpRight size={16} /></Link>
      </div>
      <div className="catalog-grid">
        {featured.map((product) => <ProductCard key={product.sku} product={product} onSave={toggleSave}
          isSaved={(item, config) => wishlist.some(({ id }) => id === makeDesign(item, config).id)} />)}
      </div>
    </section>
    <section className="section-shell maison-section maison-split" id="savoir-faire">
      <div className="maison-atelier-photo"><Image src="/reference/images/atelier.jpg" alt="Jewelry tools and workbench at the atelier" fill sizes="(max-width: 760px) 100vw, 55vw" /></div>
      <div className="maison-split-copy">
        <p className="eyebrow">SAVOIR-FAIRE</p>
        <h2>From rough stone to finished piece.</h2>
        <p>Cut, polish and setting determine how a gemstone meets the light. Explore the Céleste’s six claws and open gallery in 3D, then compare metals, cuts and settings in the atelier.</p>
        <Link className="button button--gold" href="/configure/celeste-cathedral-solitaire">Design the Céleste <ArrowUpRight size={16} /></Link>
      </div>
    </section>
    <section className="section-shell maison-section" id="certifications">
      <div className="maison-section-heading"><div><p className="eyebrow">THE AURELIA ATELIER</p><h2>Certification and care.</h2></div>
        <Link className="text-button" href={productHref(solitaire)}>View a piece’s details <ArrowUpRight size={16} /></Link></div>
      <div className="maison-trust">{pillars.map(({ icon: Icon, title, detail }) => <article key={title}>
        <Icon size={21} strokeWidth={1.45} /><h3>{title}</h3><p>{detail}</p>
      </article>)}</div>
    </section>
    <SiteFooter />
  </div>;
}
