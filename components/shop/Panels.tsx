"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { configuredSku, defaultConfiguration, formatPrice, products, type Product } from "../../data/products";

import { makeDesign, type CartItem, type Design } from "./design";

function DesignThumb({ product }: { product: Product }) {
  return <div className="design-thumb"><Image src={product.image} alt="" fill sizes="80px" /></div>;
}

function DesignDetails({ design, product }: { design: Design; product: Product }) {
  const config = design.config;
  return <div className="design-description">
    <h3>{product.name}</h3>
    <p>{config.metal} · {config.stone} · {config.shape} · {config.carat} ct</p>
    {product.category === "Rings" && <p>US {config.size} · {config.setting}</p>}
    {config.fit && <p>{config.fit} · {config.setting}</p>}
    {product.maison && <p className="design-sku">{configuredSku(product, config)}</p>}
    {config.engraving && <p className="design-engraving">“{config.engraving}”</p>}
    <strong>{formatPrice(design.price)}</strong>
  </div>;
}

export function Bag({ items, adjust, onBrowse, onCheckout, onOpen }: {
  items: CartItem[]; onOpen: (item: Design) => void; adjust: (id: string, quantity: number) => void; onBrowse: () => void; onCheckout: () => void;
}) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (items.length === 0) return <div className="panel-empty"><ShoppingBag size={32} strokeWidth={1.2} /><h3>Your bag is empty.</h3><button className="button button--ink" onClick={onBrowse}>Explore the collection <ArrowRight size={16} /></button></div>;
  return <>
    <div className="panel-list">
      {items.map((item) => {
        const product = products.find(({ sku }) => sku === item.sku);
        if (!product) return null;
        return <article className="design-row" key={item.id}>
          <DesignThumb product={product} /><DesignDetails design={item} product={product} />
          <div className="design-row-actions">
            <button className="icon-button" aria-label={`Remove ${product.name}`} onClick={() => adjust(item.id, 0)}><Trash2 size={16} strokeWidth={1.4} /></button>
            <button className="text-button" onClick={() => onOpen(item)}>Open design</button>
            <div className="quantity">
              <button aria-label={`Decrease quantity of ${product.name}`} onClick={() => adjust(item.id, item.quantity - 1)}><Minus size={13} /></button>
              <span aria-live="polite">{item.quantity}</span>
              <button aria-label={`Increase quantity of ${product.name}`} onClick={() => adjust(item.id, item.quantity + 1)}><Plus size={13} /></button>
            </div>
          </div>
        </article>;
      })}
    </div>
    <div className="panel-bottom"><div className="subtotal"><span>Subtotal</span><strong>{formatPrice(total)}</strong></div>
      <button className="button button--ink w-full" onClick={onCheckout}>Continue to inquiry <ArrowRight size={16} /></button>
    </div>
  </>;
}

export function Wishlist({ items, onBrowse, onOpen, onRemove, onAdd }: {
  items: Design[]; onAdd: (item: Design) => void; onBrowse: () => void; onOpen: (design: Design) => void; onRemove: (id: string) => void;
}) {
  if (items.length === 0) return <div className="panel-empty"><Heart size={32} strokeWidth={1.2} /><h3>No saved designs yet.</h3><button className="button button--ink" onClick={onBrowse}>Explore the collection <ArrowRight size={16} /></button></div>;
  return <div className="panel-list">
    {items.map((item) => {
      const product = products.find(({ sku }) => sku === item.sku);
      if (!product) return null;
      return <article className="design-row" key={item.id}>
        <DesignThumb product={product} /><DesignDetails design={item} product={product} />
        <div className="design-row-actions">
          <button className="icon-button" aria-label={`Remove ${product.name} from saved designs`} onClick={() => onRemove(item.id)}><Trash2 size={16} strokeWidth={1.4} /></button>
          <button className="text-button" onClick={() => onOpen(item)}>Open design</button>
          <button className="text-button" onClick={() => onAdd(item)}>Add to bag</button>
        </div>
      </article>;
    })}
  </div>;
}

export function Checkout({ items, onBack, onDone, onReserve }: { items: CartItem[]; onBack: () => void; onDone: () => void; onReserve: () => void }) {
  const [mode, setMode] = useState<"inquiry" | "reservation" | "consultation">("inquiry");
  const [inquiry, setInquiry] = useState<{ name: string; reference: string }>();
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  if (inquiry) return <div className="panel-empty">
    <Check size={35} strokeWidth={1.2} /><h3>{mode === "inquiry" ? "Inquiry prepared." : mode === "reservation" ? "Reservation preview prepared." : "Consultation preview prepared."}</h3>
    <p>Thank you, {inquiry.name}. Your preview reference is <strong>{inquiry.reference}</strong>.</p>
    <p>No inquiry or payment was sent.</p>
    <button className="button button--ink" onClick={onDone}>Continue shopping</button>
  </div>;
  return <form className="inquiry" onSubmit={(event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    if (!name) return;
    if (mode === "reservation") onReserve();
    setInquiry({ name: name.split(/\s+/)[0], reference: `AU-${Date.now().toString(36).toUpperCase()}` });
  }}>
    <button type="button" className="text-button" onClick={onBack}><ArrowLeft size={15} /> Back to your bag</button>
    <p>Preview a private inquiry for your selected jewelry. This is a demo checkout.</p>
    <div className="checkout-modes" role="group" aria-label="Checkout options">
      {(["inquiry", "reservation", "consultation"] as const).map((method) => <button type="button" key={method} aria-pressed={mode === method} onClick={() => setMode(method)}>
        {method === "inquiry" ? "Private inquiry" : method === "reservation" ? "Direct reservation" : "Salon consultation"}
      </button>)}
    </div>
    {mode !== "inquiry" && <ul className="checkout-summary">{items.map((item) => <li key={item.id}>
      <span>{item.quantity} × {products.find(({ sku }) => sku === item.sku)?.name}</span>
      <span>{formatPrice(item.quantity * item.price)}</span>
    </li>)}</ul>}
    <div className="subtotal"><span>{quantity} {quantity === 1 ? "piece" : "pieces"}</span><strong>{formatPrice(total)}</strong></div>
    <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={150} /></label>
    {mode !== "inquiry" && <label>Telephone <small>optional</small><input name="telephone" autoComplete="tel" type="tel" maxLength={40} /></label>}
    {mode === "consultation" && <label>Preferred salon<select name="salon"><option>Paris</option><option>New York</option><option>Mumbai</option><option>Virtual gemologist session</option></select></label>}
    <label>Notes <small>optional</small><textarea name="notes" rows={4} maxLength={500} /></label>
    <button className="button button--ink">{mode === "inquiry" ? "Prepare inquiry" : mode === "reservation" ? "Confirm demo reservation" : "Prepare consultation"} <ArrowRight size={16} /></button>
  </form>;
}

export function SearchPanel({ onOpen }: { onOpen: (product: Product) => void }) {
  const [query, setQuery] = useState("");
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matches = products.filter((item) => terms.every((term) => `${item.name} ${item.category} ${item.stone} ${item.metal} ${item.occasion} ${item.maison?.collection ?? ""} ${item.maison?.occasion.join(" ") ?? ""}`.toLocaleLowerCase().includes(term)));
  return <>
    <label className="search-box"><Search size={20} strokeWidth={1.5} /><span className="sr-only">Search jewelry</span><input type="search" value={query} placeholder="Try diamond, gold, or rings" onChange={(event) => setQuery(event.target.value)} /></label>
    <div className="panel-list search-results">
      {matches.length === 0 && <p role="status">No pieces match your search.</p>}
      {matches.map((product) => <button className="design-row search-result" key={product.sku} onClick={() => onOpen(product)}>
        <DesignThumb product={product} />
        <DesignDetails product={product} design={makeDesign(product, defaultConfiguration(product))} />
        <ArrowRight size={17} strokeWidth={1.45} />
      </button>)}
    </div>
  </>;
}
