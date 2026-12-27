"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Heart, SlidersHorizontal } from "lucide-react";
import { categories, defaultConfiguration, designQuery, formatPrice, matchesOccasion, metals, occasions, priceFor, productHref, products, stones, type Category, type Configuration, type Metal, type Product } from "../../data/products";

const metalNames = Object.keys(metals);
const stoneNames = Object.keys(stones);
const priceBands = [
  { label: "Under $1,500", min: 0, max: 1500 },
  { label: "$1,500 to $2,500", min: 1500, max: 2500 },
  { label: "$2,500 and up", min: 2500, max: Infinity },
];
const filters = [
  { key: "metal", title: "Metal", options: metalNames },
  { key: "stone", title: "Gemstone", options: stoneNames },
  { key: "occasion", title: "Occasion", options: occasions },
  { key: "price", title: "Price", options: priceBands.map((band) => band.label) },
] as const;

type Filter = (typeof filters)[number]["key"];
const emptyFilters = { metal: "", stone: "", occasion: "", price: "" };

export function ProductCard({ product, onSave, isSaved, preview }: {
  product: Product; onSave: (product: Product, config: Configuration) => void;
  isSaved: (product: Product, config: Configuration) => boolean; preview?: Metal;
}) {
  const [local, setLocal] = useState<{ base?: Metal; alloy: Metal }>();
  const selected = local && local.base === preview ? local.alloy : preview;
  const alloy = selected ?? product.metal;
  const config = { ...defaultConfiguration(product), metal: alloy };
  const saved = isSaved(product, config);
  const href = selected ? `${productHref(product)}?metal=${designQuery(config).get("metal")}` : productHref(product);
  return <article className="product-card">
    <div className="product-photo">
      <Link href={href} aria-label={`View ${product.name}`}>
        <Image src={product.image} alt={product.name} fill style={{ objectPosition: product.maison?.imagePosition }} sizes="(max-width: 650px) 50vw, (max-width: 1050px) 33vw, 25vw" />
        {alloy !== product.metal && <i className="product-alloy-tint" style={{ backgroundColor: metals[alloy].swatch }} />}
      </Link>
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className={`product-heart${saved ? " is-saved" : ""}`} onClick={() => onSave(product, config)} aria-label={`${saved ? "Remove" : "Save"} ${product.name}`} aria-pressed={saved}><Heart size={18} strokeWidth={1.45} /></button>
    </div>
    <div className="product-description">
      <div>
        <Link href={href} className="product-title">{product.name}</Link>
        <p>{alloy} · {product.stone}{product.maison && ` · ${product.maison.collection}`}</p>
        <strong>From {formatPrice(priceFor(product, config))}</strong>
        <div className="catalog-swatches" role="group" aria-label={`Metal previews for ${product.name}`}>
          {(Object.keys(metals) as Metal[]).map((metal) => <button type="button" key={metal} title={metal}
            aria-label={`Preview ${product.name} in ${metal}`} aria-pressed={alloy === metal}
            onClick={() => setLocal({ base: preview, alloy: metal })}><i style={{ backgroundColor: metals[metal].swatch }} /></button>)}
        </div>
      </div>
      <Link href={href} className="product-arrow" aria-label={`Customize ${product.name}`}><ArrowUpRight size={18} strokeWidth={1.35} /></Link>
    </div>
  </article>;
}

export function Catalog({ category, setCategory, onSave, isSaved }: {
  category: Category | "All Jewelry"; setCategory: (category: Category | "All Jewelry") => void;
  onSave: (product: Product, config: Configuration) => void; isSaved: (product: Product, config: Configuration) => boolean;
}) {
  const [values, setValues] = useState(emptyFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(25000);
  const [preview, setPreview] = useState<Metal>();
  const reduced = useReducedMotion();
  const activeCount = Object.values(values).filter(Boolean).length + Number(maxPrice < 25000) + Number(!!preview);
  const results = useMemo(() => {
    const band = priceBands.find((option) => option.label === values.price);
    return products.flatMap((item) => {
      if (category !== "All Jewelry" && item.category !== category) return [];
      if (values.metal && item.metal !== values.metal) return [];
      if (values.stone && item.stone !== values.stone) return [];
      if (values.occasion && !matchesOccasion(item, values.occasion)) return [];
      const config = defaultConfiguration(item);
      if (preview) config.metal = preview;
      const price = priceFor(item, config);
      if (maxPrice < 25000 && price > maxPrice || band && (price < band.min || price >= band.max)) return [];
      return [{ item, price }];
    }).sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.item.name.localeCompare(b.item.name);
      return 0;
    });
  }, [category, values, maxPrice, preview, sort]);

  function resetFilters() {
    setValues(emptyFilters);
    setMaxPrice(25000);
    setPreview(undefined);
  }

  return <section id="collections" className="catalog section-shell" aria-labelledby="collection-title">
    <div className="section-intro">
      <div className="eyebrow section-eyebrow"><i /> THE COLLECTIONS <i /></div>
      <h1 id="collection-title">Find your <em>forever.</em></h1>
      <p>Fine jewelry for the moments that become part of you.</p>
    </div>
    <div className="catalog-toolbar">
      <div className="category-tabs" role="group" aria-label="Jewelry category">
        {(["All Jewelry", ...categories] as const).map((name) => <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)} className={category === name ? "active" : ""}>{name}</button>)}
      </div>
      <div className="catalog-tools">
      <select className="catalog-sort" aria-label="Sort jewelry pieces" value={sort} onChange={(event) => setSort(event.target.value)}>
        <option value="featured">Sort: Featured</option><option value="price-asc">Price: Low to high</option>
        <option value="price-desc">Price: High to low</option><option value="name">Name: A to Z</option>
      </select>
      <button className={`filter-toggle${showFilters ? " active" : ""}`} aria-expanded={showFilters} aria-controls="catalog-filters" onClick={() => setShowFilters(!showFilters)}>
        <SlidersHorizontal size={15} strokeWidth={1.55} /> Filters{activeCount > 0 && <span className="filter-count">{activeCount}</span>} <ChevronDown size={14} strokeWidth={1.5} />
      </button>
      </div>
    </div>
    <AnimatePresence initial={false}>
      {showFilters && <motion.div id="catalog-filters" className="filter-panel" initial={{ opacity: 0, y: reduced ? 0 : -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .19 }}>
        {filters.map(({ key, title, options }) => <label key={key}>{title}<select aria-label={title} value={values[key]} onChange={(event) => setValues({ ...values, [key as Filter]: event.target.value })}>
          <option value="">Any {title.toLowerCase()}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select></label>)}
        <label>Preview all metals in<select aria-label="Preview all metals in" value={preview ?? ""} onChange={(event) => setPreview(event.target.value as Metal || undefined)}>
          <option value="">Original metal</option>{metalNames.map((metal) => <option key={metal}>{metal}</option>)}
        </select></label>
        <label>Maximum price <span>{maxPrice === 25000 ? "Any price" : formatPrice(maxPrice)}</span>
          <input aria-label="Maximum price" type="range" min={500} max={25000} step={250} value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} />
        </label>
        {activeCount > 0 && <button className="text-button filter-clear" onClick={resetFilters}>Clear filters</button>}
      </motion.div>}
    </AnimatePresence>
    <div className="sr-only" role="status">{results.length} {results.length === 1 ? "piece" : "pieces"} found</div>
    <div className="catalog-grid">
      {results.map(({ item }) => <motion.div key={item.sku} initial={reduced ? false : { opacity: .72, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
        <ProductCard product={item} onSave={onSave} isSaved={isSaved} preview={preview} />
      </motion.div>)}
    </div>
    {results.length === 0 && <div className="catalog-empty"><h3>No pieces match these filters.</h3><button className="text-button" onClick={() => { resetFilters(); setCategory("All Jewelry"); }}>Show all jewelry</button></div>}
  </section>;
}
