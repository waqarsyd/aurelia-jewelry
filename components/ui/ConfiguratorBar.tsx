"use client";

import Link from "next/link";
import { ArrowUpRight, Expand, Heart, Minus, Plus, RotateCcw, ShoppingBag } from "lucide-react";
import { formatPrice, metals, priceFor, productHref, solitaire, sizes, stones, validateConfiguration, type Configuration, type Metal, type Stone } from "../../data/products";
import type { CameraAction } from "../three/ScrollScene";

export function ConfiguratorBar({ open, config, onChange, onAdd, onSave, saved, available, camera }: {
  open: boolean;
  config: Configuration;
  onChange: (config: Configuration) => void;
  onAdd: () => void;
  onSave: () => void;
  saved: boolean;
  available: boolean;
  camera: (action: CameraAction) => void;
}) {
  const price = priceFor(solitaire, config);
  const error = validateConfiguration(solitaire, config);
  return <section className="atelier-panel" aria-label="Customize the solitaire" aria-hidden={!open} inert={!open}>
    {available && <div className="atelier-camera" aria-label="3D camera controls">
      <span><Expand size={14} strokeWidth={1.3} /> Drag to rotate</span>
      <button onClick={() => camera("out")} aria-label="Zoom out" title="Zoom out"><Minus size={15} /></button>
      <button onClick={() => camera("in")} aria-label="Zoom in" title="Zoom in"><Plus size={15} /></button>
      <button onClick={() => camera("reset")} aria-label="Reset view" title="Reset view"><RotateCcw size={14} /></button>
      {config.engraving.trim() && <button className="atelier-engraving-view" onClick={() => camera("engraving")}>View engraving</button>}
    </div>}
    {error && <p className="atelier-validation" role="alert">{error}</p>}
    <div className="atelier-fields">
      <label className="atelier-select"><span>Metal</span><i style={{ background: metals[config.metal].swatch }} />
        <select aria-label="Metal" value={config.metal} onChange={(event) => onChange({ ...config, metal: event.target.value as Metal })}>
          {Object.keys(metals).map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="atelier-select"><span>Gemstone</span><i style={{ background: stones[config.stone].swatch }} />
        <select aria-label="Gemstone" value={config.stone} onChange={(event) => {
          const stone = event.target.value as Stone;
          onChange({ ...config, stone, shape: stone === "Emerald" ? "Emerald" : stone === "Ruby" ? "Oval" : "Round" });
        }}>{Object.keys(stones).map((value) => <option key={value}>{value}</option>)}</select>
      </label>
      <label className="atelier-select"><span>Ring size</span>
        <select aria-label="Ring size" value={config.size} onChange={(event) => onChange({ ...config, size: Number(event.target.value) })}>
          {sizes.map((size) => <option value={size} key={size}>US {size}</option>)}
        </select>
      </label>
      <label className="atelier-engraving"><span>Engraving</span><input aria-label="Engraving" value={config.engraving} maxLength={24}
        placeholder="Add a personal note" onChange={(event) => onChange({ ...config, engraving: event.target.value })} /></label>
      <div className="atelier-purchase"><span aria-live="polite">{formatPrice(price)} <small>USD</small></span>
        <button className="story-primary" onClick={onAdd} disabled={Boolean(error)}><ShoppingBag size={16} strokeWidth={1.45} /> Add to bag</button>
        <button className={`atelier-save${saved ? " is-saved" : ""}`} aria-label={saved ? "Remove saved design" : "Save design"} aria-pressed={saved} disabled={Boolean(error)} onClick={onSave}><Heart size={17} strokeWidth={1.4} /></button>
      </div>
    </div>
    <div className="atelier-full-link"><Link href={productHref(solitaire)}>Open the full customizer <ArrowUpRight size={13} /></Link></div>
  </section>;
}
