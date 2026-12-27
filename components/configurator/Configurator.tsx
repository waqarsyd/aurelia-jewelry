"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { makeDesign } from "../shop/design";
import { Overlay } from "../shop/Overlay";
import { useConfiguration, useShop } from "../shop/ShopProvider";
import type { ARLaunch, CameraAction as Action } from "../three/JewelryViewer";
import { BadgeCheck, Box, ChevronDown, Layers3, CircleHelp, Eye, Heart, Minus, Play, Pause, Plus, RotateCcw, RotateCw, Ruler, ShoppingBag, Smartphone, Sparkles } from "lucide-react";
import { caratsFor, configuredSku, designIssues, designQuery, engravingLimit, formatPrice, metals, priceBreakdown, productHref, settingsFor, shapes, sizes, stones, type Configuration, type Lighting, type Metal, type Product, type Stone } from "../../data/products";

const JewelryViewer = dynamic(() => import("../three/JewelryViewer"), { ssr: false });
import { GEMSTONES, RING_SIZE_GUIDE } from "../../data/maison-reference";

const lighting: Lighting[] = ["Day", "Warm Evening", "Studio"];


function SizeGuide({ onBack, onSelect, current }: { onBack: () => void; onSelect: (size: number) => void; current: number }) {
  return <div className="guide-content">
    <Ruler size={30} strokeWidth={1.2} />
    <h3>Find your size.</h3>
    <p>Measure the inside diameter of a ring that fits the intended finger. Match that measurement to the closest US size below.</p>
    <table><thead><tr><th>US size</th><th>UK</th><th>EU</th><th>Inside diameter</th></tr></thead>
      <tbody>{sizes.map((size) => {
        const international = RING_SIZE_GUIDE.find((row) => Number(row.us) === size);
        const diameter = 14.9 + (size - 4) * .813;
        return <tr key={size}>
          <td><button className="text-button" type="button" aria-pressed={current === size} onClick={() => onSelect(size)} aria-label={`Select size US ${size}`}>{size}</button></td>
          <td>{international?.uk ?? "—"}</td><td>{international?.eu ?? (diameter * Math.PI).toFixed(1)}</td>
          <td>{international?.mm ?? `${diameter.toFixed(1)} mm`}</td>
        </tr>;
      })}</tbody>
    </table>
    <p>Measure in the evening. Wider bands may benefit from going up half a size.</p>
    <button className="button button--ink" onClick={onBack}>Back to your design</button>
  </div>;
}

function ARGuide({ product, config, launch, exploded }: { product: Product; config: Configuration; launch: ARLaunch | null; exploded: boolean }) {
  const [error, setError] = useState(false);
  const [copy, setCopy] = useState<"copied" | "manual">();
  const link = new URL(`${productHref(product)}?${designQuery(config, exploded)}`, window.location.origin).href;
  const model = product.model;
  const absoluteGlb = model ? new URL(model.glb, window.location.href).href : "";
  const sceneViewer = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(absoluteGlb)}&mode=ar_preferred#Intent;scheme=https;package=com.google.android.googlequicksearchbox;S.browser_fallback_url=${encodeURIComponent(window.location.href)};end;`;
  return <div className="guide-content">
    <Smartphone size={34} strokeWidth={1.2} />
    <p>{launch ? "Open an AR preview of your current design. Move your device to inspect the piece at scale."
      : "Available AR options depend on your device and the assets supplied for this piece."}</p>
    {launch && <button className="button button--gold" onClick={() => {
      setError(false);
      void launch().catch(() => setError(true));
    }}>View current design in WebXR</button>}
    {error && <p className="rule-error" role="alert">The AR session could not start. Check your browser’s permissions and try again.</p>}
    {model?.usdz && <a className="button button--gold" rel="ar" href={model.usdz}><img src={product.image} alt="" hidden />Open in iOS Quick Look</a>}
    {model?.glb && <a className="button button--gold" href={sceneViewer}>Open in Android Scene Viewer</a>}
    <div className="ar-platforms"><span>iOS · USDZ Quick Look</span><span>Compatible devices · WebXR</span></div>
    <button type="button" className="button button--outline-light" onClick={async () => {
      try { await navigator.clipboard.writeText(link); setCopy("copied"); }
      catch { setCopy("manual"); }
    }}>Copy design link</button>
    {copy === "copied" && <p role="status">Design link copied.</p>}
    {copy === "manual" && <label>Design link<input aria-label="Design link" value={link} readOnly onFocus={(event) => event.target.select()} /></label>}
  </div>;
}

export function Configurator({ product, seed, initialExplode }: { product: Product; seed?: Partial<Configuration>; initialExplode?: boolean }) {
  const [config, setConfig] = useConfiguration(product, seed);
  const { drawer, addToBag, toggleSave, wishlist } = useShop();
  const [exploded, setExploded] = useState(Boolean(initialExplode && product.category === "Rings"));
  const [autoRotate, setAutoRotate] = useState(false);
  const [launch, setLaunch] = useState<ARLaunch | null>(null);
  const onARReady = useCallback((next: ARLaunch | null) => setLaunch(() => next), []);
  const [light, setLight] = useState<Lighting>("Studio");
  const [command, setCommand] = useState<{ action: Action; id: number }>();
  const [view, setView] = useState<"design" | "size" | "ar">("design");
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => { setUnavailable(true); setReady(false); }, []);
  const isRing = product.category === "Rings";
  const issues = designIssues(product, config);
  const error = issues.some((issue) => issue.severity === "error");
  const breakdown = priceBreakdown(product, config);
  const limit = engravingLimit(product);
  const sku = configuredSku(product, config);
  const profile = GEMSTONES[designQuery(config).get("gemstone") as keyof typeof GEMSTONES];
  const saved = wishlist.some(({ id }) => id === makeDesign(product, config).id);

  function change<Key extends keyof Configuration>(key: Key, value: Configuration[Key]) {
    setConfig({ ...config, [key]: value });
  }

  function run(action: Action) { setCommand((current) => ({ action, id: (current?.id ?? 0) + 1 })); }

  return <>
  <div className="detail-grid">
    <div className={`detail-preview detail-preview--${light.toLowerCase().replace(" ", "-")}${unavailable ? " detail-preview--photo" : ""}`}>
      <div className="preview-tag"><Box size={15} strokeWidth={1.45} /> {unavailable ? "PRODUCT PHOTO" : exploded ? "EXPLODED VIEW" : "3D DESIGN STUDIO"}</div>
      {isRing && !unavailable && <button className="explode-toggle" aria-pressed={exploded} disabled={!ready} onClick={() => setExploded(!exploded)}>
        <Layers3 size={17} strokeWidth={1.45} /> {exploded ? "Assemble view" : "Explode view"}
      </button>}
      <div className="preview-stage">
        {!ready && <Image src={product.image} alt={product.name} fill sizes="(max-width: 760px) 100vw, 55vw" className="preview-image" priority />}
        {!unavailable && <div className="preview-canvas" onKeyDown={(event) => {
          const actions: Record<string, Action> = { ArrowLeft: "left", ArrowRight: "right", "+": "in", "-": "out", Home: "reset" };
          if (actions[event.key]) { event.preventDefault(); run(actions[event.key]); }
        }} tabIndex={ready ? 0 : -1} aria-label="Jewelry viewer. Use the left and right arrow keys to rotate, plus and minus to zoom, and Home to reset.">
          <JewelryViewer config={config} product={product} light={light} command={command} exploded={exploded} autoRotate={autoRotate} paused={Boolean(drawer) || view !== "design"} onReady={onReady} onUnavailable={onUnavailable} onARReady={onARReady} />
        </div>}
        {!ready && <div className="preview-status" role="status">{unavailable ? "3D preview unavailable on this device" : <><span className="loading-spinner" /> Loading the 3D preview</>}</div>}
      </div>
      {!unavailable && <><div className="preview-controls" aria-label="Viewer controls">
        <div className="camera-controls">
          <button aria-label="Rotate left" title="Rotate left" disabled={!ready} onClick={() => run("left")}><RotateCcw size={17} /></button>
          <button aria-label="Rotate right" title="Rotate right" disabled={!ready} onClick={() => run("right")}><RotateCw size={17} /></button>
          <button aria-label="Zoom out" title="Zoom out" disabled={!ready} onClick={() => run("out")}><Minus size={17} /></button>
          <button aria-label="Zoom in" title="Zoom in" disabled={!ready} onClick={() => run("in")}><Plus size={17} /></button>
          <button className="reset-button" disabled={!ready} onClick={() => run("reset")}>Reset view</button>
        </div>
        <div className="camera-controls camera-presets" aria-label="Camera presets">
          {([["reset", isRing ? "¾ view" : "Front"], ["crown", isRing ? "Crown" : "Detail"], ["profile", "Profile"], ...(isRing ? [["engraving", "Inside band"]] : [])] as [Action, string][]).map(([action, label]) =>
            <button key={action} disabled={!ready} onClick={() => { setAutoRotate(false); if (action === "engraving") setExploded(false); run(action); }}>{label}</button>)}
          <button aria-pressed={autoRotate} aria-label={autoRotate ? "Pause rotation" : "Auto-rotate"} title="Auto-rotate" disabled={!ready}
            onClick={() => setAutoRotate(!autoRotate)}>{autoRotate ? <Pause size={14} /> : <Play size={14} />}</button>
        </div>
        <p>Drag to rotate · Pinch or Ctrl + scroll to zoom</p>
      </div>
      <div className="studio-light" role="group" aria-label="Studio lighting">
        <Sparkles size={15} />
        {lighting.map((item) => <button key={item} aria-pressed={item === light} onClick={() => setLight(item)}>{item === "Warm Evening" ? "Evening" : item}</button>)}
      </div></>}
    </div>

    <div className="detail-options">
      <div className="eyebrow detail-eyebrow">{product.category} <span /> {product.sku}</div>
      <h1>{product.name}</h1>
      <p className="detail-description">{product.description}</p>
      <div className="detail-price" aria-live="polite">{formatPrice(breakdown.total)}<span>USD</span></div>

      <details className="price-breakdown">
        <summary>Price breakdown</summary>
        <dl>{([
          ["Atelier craftsmanship", breakdown.basePrice], ["Metal", breakdown.metalAdjustment],
          ["Gemstone and cut", breakdown.gemstoneCost], ["Setting", breakdown.settingCost],
          ["Size adjustment", breakdown.sizeAdjustment], ["Engraving", breakdown.engravingCost],
        ] as const).map(([label, cost]) => <div key={label}><dt>{label}</dt><dd>{formatPrice(cost)}</dd></div>)}</dl>
      </details>
      {product.maison && <p className="configured-sku">Design SKU <code>{sku}</code></p>}

      <fieldset>
        <legend>Metal <span>{config.metal === "Platinum" ? "950 Platinum" : `18K ${config.metal}`}</span></legend>
        <div className="choice-row">
          {(Object.keys(metals) as Metal[]).map((metal) => <button type="button" key={metal} className="swatch-choice" aria-pressed={metal === config.metal} onClick={() => change("metal", metal)}><i style={{ backgroundColor: metals[metal].swatch }} />{metal}</button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Gemstone <span>{config.stone}</span></legend>
        <div className="choice-row">
          {(Object.keys(stones) as Stone[]).map((stone) => <button type="button" key={stone} className="swatch-choice" aria-pressed={stone === config.stone} onClick={() => change("stone", stone)}><i style={{ backgroundColor: stones[stone].swatch }} />{stone}</button>)}
        </div>
      </fieldset>
      <div className="option-grid">
        <label>Shape<select aria-label="Shape" value={config.shape} onChange={(event) => change("shape", event.target.value as Configuration["shape"])}>{shapes.map((shape) => <option key={shape}>{shape}</option>)}</select></label>
        <label>Carat weight<select aria-label="Carat weight" value={config.carat} onChange={(event) => change("carat", Number(event.target.value))}>{caratsFor(product).map((carat) => <option key={carat} value={carat}>{carat.toFixed(2)} ct</option>)}</select></label>
        {(isRing || product.maison) && <label>Setting / band<select aria-label="Setting / band" value={config.setting} onChange={(event) => change("setting", event.target.value as Configuration["setting"])}>{settingsFor(product).map((setting) => <option key={setting}>{setting}</option>)}</select></label>}
        {isRing && <div className="ring-size">
          <label>Ring size<select aria-label="Ring size" value={config.size} onChange={(event) => change("size", Number(event.target.value))}>{sizes.map((size) => <option key={size} value={size}>US {size}</option>)}</select></label>
          <button type="button" className="text-button size-guide" onClick={() => setView("size")}><CircleHelp size={14} /> Size guide</button>
        </div>}
        {!isRing && product.maison && <label>{product.category === "Earrings" ? "Fit" : "Length"}
          <select value={config.fit} onChange={(event) => change("fit", event.target.value)}>
            {product.maison.sizes.map((fit) => <option key={fit}>{fit}</option>)}
          </select>
        </label>}
      </div>
      {limit > 0 && <div className="engraving">
        <label htmlFor="engraving-text">{isRing ? "Inside-band engraving" : "Engraving"} <span>{config.engraving.length}/{limit}</span></label>
        <input id="engraving-text" maxLength={limit} disabled={config.setting === "Knife-Edge"} placeholder="Your words, initials, or date" value={config.engraving} onChange={(event) => change("engraving", event.target.value)} />
        {config.engraving.trim() && <div className="engraving-preview"><span>{config.engraving}</span>{isRing && <button type="button" className="text-button" disabled={!ready} onClick={() => { setExploded(false); run("engraving"); }}><Eye size={15} /> View inside band</button>}</div>}
      </div>}

      {issues.map((issue) => <div className={issue.severity === "error" ? "rule-error" : "rule-note"} key={issue.id}>
        <p role={issue.severity === "error" ? "alert" : "status"}>{issue.message}</p>
        {issue.fix && <button type="button" className="text-button" onClick={() => setConfig({ ...config, ...issue.fix })}>{issue.fixLabel}</button>}
      </div>)}
      <div className="detail-actions">
        <button className="button button--ink add-button" disabled={Boolean(error)} onClick={() => addToBag(product, config)}><ShoppingBag size={17} strokeWidth={1.55} /> Add to bag</button>
        <button className={`button save-design${saved ? " is-saved" : ""}`} disabled={Boolean(error)} aria-label={saved ? "Remove saved design" : "Save design"} aria-pressed={saved} onClick={() => toggleSave(product, config)}><Heart size={19} strokeWidth={1.5} /></button>
      </div>
      <button className="ar-button" onClick={() => setView("ar")}><Smartphone size={17} strokeWidth={1.5} /> Try on in AR</button>

      <details className="product-disclosure"><summary><BadgeCheck size={17} /> Certification, hallmarks & care <ChevronDown size={17} /></summary>
        <div className="disclosure-content">
          <div className="cert-badges"><span>GIA</span><span>IGI</span></div>
          <p>GIA and IGI are the grading laboratories supported for eligible stones. A certificate number is confirmed at fulfillment. This demo piece has no assigned report.</p>
          {product.maison && <><p>{product.maison.story}</p><dl className="spec-details">
            <div><dt>Collection</dt><dd>{product.maison.collection}</dd></div>
            <div><dt>Reference gemstone</dt><dd>{profile.name} · {profile.hardness}</dd></div>
            <div><dt>Reference origin and grade</dt><dd>{profile.origin} · {profile.clarity}</dd></div>
            <div><dt>Laboratory profiles</dt><dd>{profile.certification} · Piece reference {product.maison.certification}</dd></div>
            <div><dt>Reference weight</dt><dd>{product.maison.weightGrams} g</dd></div>
          </dl></>}
          <p>Metal hallmark <strong>{metals[config.metal].hallmark}</strong>. Clean with a soft cloth and store separately. Keep emeralds away from ultrasonic cleaning, steam, and solvents.</p>
        </div>
      </details>
    </div>
  </div>
  <AnimatePresence>
    {view !== "design" && <Overlay variant="modal" title={view === "size" ? "Ring size guide" : "Try on in AR"} close={() => setView("design")}>
      {view === "size" ? <SizeGuide current={config.size} onSelect={(size) => { change("size", size); setView("design"); }} onBack={() => setView("design")} /> : <ARGuide product={product} config={config} exploded={exploded} launch={launch} />}
    </Overlay>}
  </AnimatePresence>
  </>;
}
