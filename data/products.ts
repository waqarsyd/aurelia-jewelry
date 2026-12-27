import { calculatePrice as referencePrice, CARAT_OPTIONS, PRODUCTS, SETTINGS, validateConfiguration as referenceValidation, type CutShape, type GemstoneId, type JewelryConfiguration, type JewelryProduct, type MetalId, type Occasion as ReferenceOccasion, type SettingStyle } from "./maison-reference";

export const categories = ["Rings", "Necklaces", "Earrings", "Bracelets"] as const;
export const metals = {
  "Yellow Gold": { color: "#d6ac60", swatch: "#d8ac57", price: 0, hallmark: "18K / 750" },
  "Rose Gold": { color: "#d8a08c", swatch: "#d5a296", price: 100, hallmark: "18K / 750" },
  "White Gold": { color: "#e9e8e2", swatch: "#e1dfda", price: 125, hallmark: "18K / 750" },
  Platinum: { color: "#e2e4e8", swatch: "#bfc4c8", price: 420, hallmark: "PT / 950" },
} as const;
export const stones = {
  Diamond: { color: "#f4f7ff", swatch: "#f5f5f3", ior: 2.417, price: 850 },
  Sapphire: { color: "#7f9bff", swatch: "#304e94", ior: 1.77, price: 450 },
  Emerald: { color: "#60d5a3", swatch: "#347055", ior: 1.58, price: 385 },
  Ruby: { color: "#f27c97", swatch: "#8f3149", ior: 1.77, price: 525 },
} as const;

export type Metal = keyof typeof metals;
export type Stone = keyof typeof stones;
export type Category = (typeof categories)[number];
export type Shape = "Round" | "Oval" | "Emerald" | "Pear" | "Cushion";
export type Setting = "Classic prong" | "Bezel" | "Cathedral" | "Micro-Pavé Halo" | "Trilogy" | "Knife-Edge";
export type Occasion = "Engagement" | "Anniversary" | "Everyday" | "Gifting" | "Wedding" | "Gala";
export type Lighting = "Day" | "Warm Evening" | "Studio";

export type Configuration = {
  metal: Metal;
  stone: Stone;
  shape: Shape;
  carat: number;
  setting: Setting;
  size: number;
  fit?: string;
  engraving: string;
};

export type Product = {
  sku: string;
  slug: string;
  name: string;
  category: Category;
  metal: Metal;
  stone: Stone;
  shape: Shape;
  carat: number;
  base: number;
  image: string;
  description: string;
  occasion: Occasion;
  maison?: JewelryProduct;
  badge?: string;
  model?: { glb: string; usdz?: string; scale?: number };
};

const originals: Product[] = [
  { sku: "AU-R01", slug: "aurelia-solitaire", name: "The Aurelia Solitaire", category: "Rings", metal: "Yellow Gold", stone: "Diamond", shape: "Round", carat: 1, base: 1250, image: "/images/solitaire.webp", description: "A round brilliant diamond, lifted on six fine prongs above a polished band. Our signature solitaire leaves room for light to touch every facet.", occasion: "Engagement", badge: "Bestseller" },
  { sku: "AU-N01", slug: "verdant-pendant", name: "The Verdant Pendant", category: "Necklaces", metal: "Yellow Gold", stone: "Emerald", shape: "Emerald", carat: 0.5, base: 730, image: "/images/verdant-pendant.webp", description: "An emerald-cut green stone suspended on a delicate gold chain. A little color to wear close.", occasion: "Gifting", badge: "New" },
  { sku: "AU-E01", slug: "lumiere-hoops", name: "The Lumière Hoops", category: "Earrings", metal: "Yellow Gold", stone: "Diamond", shape: "Round", carat: 0.5, base: 530, image: "/images/lumiere-hoops.webp", description: "Petite polished gold hoops with a line of round diamonds along the curve.", occasion: "Everyday" },
  { sku: "AU-B01", slug: "eternity-bracelet", name: "The Eternity Bracelet", category: "Bracelets", metal: "Yellow Gold", stone: "Diamond", shape: "Round", carat: 2, base: 1750, image: "/images/eternity-bracelet.webp", description: "A continuous row of brilliant stones on a flexible setting, finished with a concealed clasp.", occasion: "Anniversary" },
  { sku: "AU-R02", slug: "celeste-ring", name: "The Céleste Ring", category: "Rings", metal: "White Gold", stone: "Sapphire", shape: "Emerald", carat: 1.5, base: 1180, image: "/images/celeste.webp", description: "An emerald-cut blue sapphire on a cool gold setting, inspired by the first hour of night.", occasion: "Engagement" },
  { sku: "AU-R03", slug: "rouge-ring", name: "The Rouge Ring", category: "Rings", metal: "Rose Gold", stone: "Ruby", shape: "Oval", carat: 1, base: 970, image: "/images/rouge.webp", description: "An oval ruby set in warm rose gold with a narrow band and a little room to catch the light.", occasion: "Anniversary" },
  { sku: "AU-R04", slug: "verde-ring", name: "The Verde Ring", category: "Rings", metal: "Yellow Gold", stone: "Emerald", shape: "Emerald", carat: 1, base: 1110, image: "/images/verde.webp", description: "A deep green emerald in a sculpted setting with fine proportions and a polished finish.", occasion: "Gifting" },
  { sku: "AU-N02", slug: "stillwater-pendant", name: "The Stillwater Pendant", category: "Necklaces", metal: "Yellow Gold", stone: "Diamond", shape: "Pear", carat: 0.5, base: 720, image: "/images/drop.webp", description: "A single pear-shaped diamond suspended on a fine gold chain.", occasion: "Everyday" },
];

const metalMap: Record<MetalId, Metal> = { "yellow-gold": "Yellow Gold", "rose-gold": "Rose Gold", "white-gold": "White Gold", platinum: "Platinum" };
const stoneMap: Record<GemstoneId, Stone> = { diamond: "Diamond", sapphire: "Sapphire", emerald: "Emerald", ruby: "Ruby" };
const shapeMap: Record<CutShape, Shape> = { round: "Round", oval: "Oval", "emerald-cut": "Emerald", pear: "Pear", cushion: "Cushion" };
const settingMap: Record<SettingStyle, Setting> = { cathedral: "Cathedral", bezel: "Bezel", "pave-halo": "Micro-Pavé Halo", trilogy: "Trilogy", "knife-edge": "Knife-Edge" };
const occasionMap: Record<ReferenceOccasion, Occasion> = { engagement: "Engagement", anniversary: "Anniversary", everyday: "Everyday", wedding: "Wedding", gala: "Gala" };

function matchesKey<K extends string, T>(map: Record<K, T>, value: string): value is K {
  return Object.hasOwn(map, value);
}

function keyFor<K extends string, T>(map: Record<K, T>, value: T): K | undefined {
  return (Object.keys(map) as K[]).find((key) => map[key] === value);
}

export const products: Product[] = [...originals, ...PRODUCTS.map((maison): Product => ({
  sku: maison.id,
  slug: maison.slug,
  name: maison.name,
  category: categories.find((category) => category.toLowerCase() === maison.category)!,
  metal: metalMap[maison.defaultMetal],
  stone: stoneMap[maison.defaultGemstone],
  shape: shapeMap[maison.defaultShape],
  carat: maison.defaultCarat,
  base: maison.basePrice,
  image: `/reference${maison.image}`,
  description: maison.description,
  occasion: occasionMap[maison.occasion[0]],
  badge: maison.badge,
  maison,
  model: maison.glbUrl ? { glb: maison.glbUrl } : undefined,
}))];
export const solitaire = originals[0];
export const productHref = (product: Product) => `/product/${product.slug}`;
export const shapes: Shape[] = ["Round", "Oval", "Emerald", "Pear", "Cushion"];
export const settings: Setting[] = ["Classic prong", "Bezel", "Cathedral", "Micro-Pavé Halo", "Trilogy", "Knife-Edge"];
export const sizes = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];
export const carats = [0.5, 0.75, 1, 1.5, 2, 2.5, 3];
export const occasions: Occasion[] = ["Engagement", "Anniversary", "Everyday", "Gifting", "Wedding", "Gala"];
export const matchesOccasion = (product: Product, occasion: string) => product.maison
  ? product.maison.occasion.some((key) => occasionMap[key] === occasion) : product.occasion === occasion;
export const caratsFor = (product: Product) => product.maison ? CARAT_OPTIONS : carats;
export const settingsFor = (product: Product) => product.maison
  ? (Object.keys(SETTINGS) as SettingStyle[]).filter((key) => SETTINGS[key].supportedCategories.includes(product.maison!.category)).map((key) => settingMap[key])
  : settings.slice(0, 3);
export const engravingLimit = (product: Product) => product.maison?.maxEngravingChars ?? (product.category === "Rings" ? 24 : 0);

export function defaultConfiguration(product: Product): Configuration {
  const maison = product.maison;
  const config: Configuration = {
    metal: product.metal, stone: product.stone, shape: product.shape, carat: product.carat,
    setting: maison ? settingMap[maison.defaultSetting] : "Classic prong",
    size: maison?.category === "rings" ? Number(maison.defaultSize) : 6, engraving: "",
  };
  if (maison && maison.category !== "rings") config.fit = maison.defaultSize;
  return config;
}

function toReference(product: JewelryProduct, config: Configuration): JewelryConfiguration {
  return {
    productId: product.id, slug: product.slug,
    metal: keyFor(metalMap, config.metal) ?? product.defaultMetal,
    gemstone: keyFor(stoneMap, config.stone) ?? product.defaultGemstone,
    shape: keyFor(shapeMap, config.shape) ?? product.defaultShape,
    carat: config.carat,
    setting: keyFor(settingMap, config.setting) ?? product.defaultSetting,
    size: product.category === "rings" ? String(config.size) : config.fit ?? product.defaultSize,
    engraving: config.engraving,
  };
}

export function priceBreakdown(product: Product, config: Configuration) {
  if (product.maison) return referencePrice(product.maison, toReference(product.maison, config));
  const basePrice = product.base;
  const metalAdjustment = metals[config.metal].price;
  const settingCost = config.setting === "Cathedral" ? 230 : config.setting === "Bezel" ? 150 : 0;
  const gemstoneCost = Math.round(stones[config.stone].price * Math.pow(config.carat, 1.23)) + (config.shape === "Round" ? 0 : 75);
  const sizeAdjustment = product.category === "Rings" ? Math.round(Math.max(0, config.size - 7) * 35) : 0;
  const engravingCost = config.engraving.trim() ? 65 : 0;
  return { basePrice, metalAdjustment, gemstoneCost, settingCost, sizeAdjustment, engravingCost,
    total: basePrice + metalAdjustment + gemstoneCost + settingCost + sizeAdjustment + engravingCost };
}

export const priceFor = (product: Product, config: Configuration) => priceBreakdown(product, config).total;

type DesignIssue = { id: string; severity: "warning" | "error"; message: string; fix?: Partial<Configuration>; fixLabel?: string };

export function designIssues(product: Product, config: Configuration): DesignIssue[] {
  if (product.maison) return referenceValidation(product.maison, toReference(product.maison, config)).map((issue) => {
    const suggestion = issue.suggestedFix;
    const fix: Partial<Configuration> = {};
    if (suggestion?.setting) fix.setting = settingMap[suggestion.setting];
    if (suggestion?.metal) fix.metal = metalMap[suggestion.metal];
    if (suggestion?.shape) fix.shape = shapeMap[suggestion.shape];
    if (suggestion?.engraving !== undefined) fix.engraving = suggestion.engraving;
    return { id: issue.id, severity: issue.severity, message: issue.message, fix: suggestion ? fix : undefined, fixLabel: issue.fixLabel };
  });
  const message = product.category === "Rings" && config.setting === "Cathedral" && config.stone === "Emerald"
    ? "Choose a classic prong or bezel setting for emeralds."
    : config.metal === "Platinum" && config.setting === "Bezel" && config.shape === "Pear"
      ? "A pear stone in a platinum piece requires a prong setting."
      : config.setting === "Bezel" && config.carat > 2 ? "Bezel settings are available up to 2 carats." : null;
  return message ? [{ id: "classic-compatibility", severity: "error", message }] : [];
}

export const validateConfiguration = (product: Product, config: Configuration) =>
  designIssues(product, config).find((issue) => issue.severity === "error")?.message ?? null;

export function isProductConfiguration(product: Product, config: Configuration) {
  return Object.hasOwn(metals, config.metal) && Object.hasOwn(stones, config.stone) && shapes.includes(config.shape)
    && caratsFor(product).includes(config.carat) && settingsFor(product).includes(config.setting) && sizes.includes(config.size)
    && typeof config.engraving === "string" && config.engraving.length <= engravingLimit(product)
    && (product.maison && product.category !== "Rings" ? product.maison.sizes.includes(config.fit ?? "") : config.fit === undefined);
}

export function designOptions(product: Product, query: URLSearchParams): Partial<Configuration> {
  const config: Partial<Configuration> = {};
  const metal = query.get("metal") ?? "";
  const stone = query.get("gemstone") ?? "";
  const shape = query.get("shape") ?? "";
  const setting = query.get("setting") ?? "";
  const carat = Number(query.get("carat"));
  const size = query.get("size");
  const engraving = query.get("engraving");
  if (matchesKey(metalMap, metal)) config.metal = metalMap[metal];
  if (matchesKey(stoneMap, stone)) config.stone = stoneMap[stone];
  if (matchesKey(shapeMap, shape)) config.shape = shapeMap[shape];
  const choice = setting === "classic-prong" ? "Classic prong" : matchesKey(settingMap, setting) ? settingMap[setting] : undefined;
  if (choice && settingsFor(product).includes(choice)) config.setting = choice;
  if (caratsFor(product).includes(carat)) config.carat = carat;
  if (size && product.category === "Rings" && sizes.includes(Number(size))) config.size = Number(size);
  if (size && product.category !== "Rings" && product.maison?.sizes.includes(size)) config.fit = size;
  if (engraving !== null && engravingLimit(product)) config.engraving = engraving.slice(0, engravingLimit(product));
  return config;
}

export function designQuery(config: Configuration, exploded = false) {
  const fields = new URLSearchParams({
    metal: keyFor(metalMap, config.metal)!,
    gemstone: keyFor(stoneMap, config.stone)!,
    shape: keyFor(shapeMap, config.shape)!,
    setting: keyFor(settingMap, config.setting) ?? "classic-prong",
    carat: String(config.carat),
    size: config.fit ?? String(config.size),
    engraving: config.engraving,
  });
  if (exploded) fields.set("explode", "1");
  return fields;
}

export function configuredSku(product: Product, config: Configuration) {
  const options = designQuery(config);
  const metal = { "Yellow Gold": "YG18", "Rose Gold": "RG18", "White Gold": "WG18", Platinum: "PT95" }[config.metal];
  const size = (config.fit ?? String(config.size)).replace(/"/g, "IN").replace(".", "P").toUpperCase();
  return `${product.slug.toUpperCase()}-${metal}-${options.get("gemstone")!.slice(0, 3).toUpperCase()}-${config.shape.toUpperCase()}${String(Math.round(config.carat * 100)).padStart(3, "0")}-${options.get("setting")!.toUpperCase()}-${size}`;
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
