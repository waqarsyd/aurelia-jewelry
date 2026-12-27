export type Category = 'rings' | 'necklaces' | 'earrings' | 'bracelets';
export type MetalId = 'yellow-gold' | 'rose-gold' | 'white-gold' | 'platinum';
export type GemstoneId = 'diamond' | 'sapphire' | 'emerald' | 'ruby';
export type CutShape = 'round' | 'emerald-cut' | 'oval' | 'pear' | 'cushion';
export type SettingStyle = 'cathedral' | 'pave-halo' | 'bezel' | 'trilogy' | 'knife-edge';
export type Occasion = 'engagement' | 'wedding' | 'gala' | 'everyday' | 'anniversary';
export type LightingPreset = 'studio' | 'day' | 'evening';

export interface MetalSpec {
  id: MetalId;
  name: string;
  shortName: string;
  hallmark: string;
  purity: string;
  multiplier: number;
  baseSurcharge: number;
  swatchHex: string;
  swatchGradient: string;
  description: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export interface GemstoneSpec {
  id: GemstoneId;
  name: string;
  origin: string;
  hardness: string;
  clarity: string;
  certification: 'GIA' | 'IGI';
  basePricePerCarat: number;
  swatchHex: string;
  color: string;
  attenuationColor: string;
  attenuationDistance: number;
  ior: number;
  transmission: number;
  roughness: number;
  thickness: number;
  dispersion: number;
  sparkleHex: string;
}

export interface CutShapeSpec {
  id: CutShape;
  name: string;
  facetProfile: string;
  priceMultiplier: number;
}

export interface SettingSpec {
  id: SettingStyle;
  name: string;
  description: string;
  priceSurcharge: number;
  allowsEngraving: boolean;
  supportedCategories: Category[];
}

export interface JewelryProduct {
  id: string;
  slug: string;
  name: string;
  collection: string;
  category: Category;
  occasion: Occasion[];
  description: string;
  story: string;
  image: string;
  imagePosition?: string;
  glbUrl?: string; // Optional external optimized .glb / .glTF model (Draco/KTX2 supported)
  basePrice: number;
  defaultMetal: MetalId;
  defaultGemstone: GemstoneId;
  defaultShape: CutShape;
  defaultCarat: number;
  defaultSetting: SettingStyle;
  defaultSize: string;
  sizes: string[];
  allowsEngraving: boolean;
  maxEngravingChars: number;
  certification: 'GIA' | 'IGI';
  weightGrams: number;
  featured?: boolean;
  badge?: string;
  modelType: 'ring' | 'necklace' | 'earrings' | 'bracelet';
}

export interface JewelryConfiguration {
  productId: string;
  slug: string;
  metal: MetalId;
  gemstone: GemstoneId;
  shape: CutShape;
  carat: number;
  setting: SettingStyle;
  size: string;
  engraving: string;
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  field: 'metal' | 'gemstone' | 'shape' | 'setting' | 'carat' | 'engraving';
  message: string;
  suggestedFix?: Partial<JewelryConfiguration>;
  fixLabel?: string;
}

export interface PriceBreakdown {
  basePrice: number;
  metalAdjustment: number;
  gemstoneCost: number;
  settingCost: number;
  sizeAdjustment: number;
  engravingCost: number;
  total: number;
}

export const METALS: Record<MetalId, MetalSpec> = {
  'yellow-gold': {
    id: 'yellow-gold',
    name: '18K Yellow Gold',
    shortName: 'Yellow Gold',
    hallmark: 'Au750',
    purity: '75.0% Pure Gold',
    multiplier: 1.0,
    baseSurcharge: 0,
    swatchHex: '#D8B36A',
    swatchGradient: 'linear-gradient(135deg, #F5E0A3 0%, #C99C4A 50%, #8C6825 100%)',
    description: 'Hand-alloyed warm champagne gold with mirror-lapped luster.',
    color: '#E6C27A',
    metalness: 1.0,
    roughness: 0.14,
    clearcoat: 0.25,
    clearcoatRoughness: 0.12,
  },
  'rose-gold': {
    id: 'rose-gold',
    name: '18K Rose Gold',
    shortName: 'Rose Gold',
    hallmark: 'Au750R',
    purity: '75.0% Gold & Copper',
    multiplier: 1.03,
    baseSurcharge: 180,
    swatchHex: '#D99E86',
    swatchGradient: 'linear-gradient(135deg, #F4C8B6 0%, #C98268 52%, #8F4F3A 100%)',
    description: 'Soft blush copper-gold blend radiating understated warmth.',
    color: '#DF9C82',
    metalness: 1.0,
    roughness: 0.15,
    clearcoat: 0.25,
    clearcoatRoughness: 0.12,
  },
  'white-gold': {
    id: 'white-gold',
    name: '18K White Gold',
    shortName: 'White Gold',
    hallmark: 'Au750W',
    purity: '75.0% Gold, Rhodium',
    multiplier: 1.05,
    baseSurcharge: 240,
    swatchHex: '#DCDCD8',
    swatchGradient: 'linear-gradient(135deg, #F8F8F6 0%, #C8C8C4 55%, #84847F 100%)',
    description: 'Rhodium-finished palladium white gold with crisp gallery gleam.',
    color: '#E8E9E6',
    metalness: 1.0,
    roughness: 0.12,
    clearcoat: 0.3,
    clearcoatRoughness: 0.08,
  },
  platinum: {
    id: 'platinum',
    name: 'Platinum 950',
    shortName: 'Platinum',
    hallmark: 'Pt950',
    purity: '95.0% Pure Platinum',
    multiplier: 1.18,
    baseSurcharge: 680,
    swatchHex: '#CECFD2',
    swatchGradient: 'linear-gradient(135deg, #FFFFFF 0%, #B8BCC2 48%, #73777E 100%)',
    description: 'Naturally white, dense, heirloom-grade noble metal forged by hand.',
    color: '#D5D8DC',
    metalness: 0.98,
    roughness: 0.11,
    clearcoat: 0.35,
    clearcoatRoughness: 0.07,
  },
};

export const GEMSTONES: Record<GemstoneId, GemstoneSpec> = {
  diamond: {
    id: 'diamond',
    name: 'Natural Diamond',
    origin: 'Botswana (Ethically Sourced)',
    hardness: '10 Mohs',
    clarity: 'D–E Color, VVS1–IF',
    certification: 'GIA',
    basePricePerCarat: 4800,
    swatchHex: '#EEF2F7',
    color: '#FFFFFF',
    attenuationColor: '#DCE8FF',
    attenuationDistance: 4.0,
    ior: 2.418,
    transmission: 0.96,
    roughness: 0.02,
    thickness: 1.4,
    dispersion: 0.044,
    sparkleHex: '#FFFFFF',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Ceylon Sapphire',
    origin: 'Ratnapura, Sri Lanka',
    hardness: '9 Mohs',
    clarity: 'Royal Blue, Eye-Clean',
    certification: 'GIA',
    basePricePerCarat: 3400,
    swatchHex: '#1D4ED8',
    color: '#2A63E6',
    attenuationColor: '#0A2472',
    attenuationDistance: 0.9,
    ior: 1.77,
    transmission: 0.88,
    roughness: 0.03,
    thickness: 1.6,
    dispersion: 0.018,
    sparkleHex: '#7CB2FF',
  },
  emerald: {
    id: 'emerald',
    name: 'Colombian Emerald',
    origin: 'Muzo, Colombia',
    hardness: '7.5–8 Mohs',
    clarity: 'Vivid Green, Minor Oil',
    certification: 'IGI',
    basePricePerCarat: 3900,
    swatchHex: '#0F8A5F',
    color: '#19A870',
    attenuationColor: '#06442C',
    attenuationDistance: 0.75,
    ior: 1.58,
    transmission: 0.82,
    roughness: 0.045,
    thickness: 1.5,
    dispersion: 0.014,
    sparkleHex: '#63F2B4',
  },
  ruby: {
    id: 'ruby',
    name: 'Burmese Ruby',
    origin: 'Mogok Valley',
    hardness: '9 Mohs',
    clarity: 'Pigeon Blood, Unheated',
    certification: 'GIA',
    basePricePerCarat: 4400,
    swatchHex: '#B91C32',
    color: '#D62444',
    attenuationColor: '#5B0617',
    attenuationDistance: 0.7,
    ior: 1.77,
    transmission: 0.84,
    roughness: 0.035,
    thickness: 1.55,
    dispersion: 0.018,
    sparkleHex: '#FF7B93',
  },
};

export const CUT_SHAPES: Record<CutShape, CutShapeSpec> = {
  round: {
    id: 'round',
    name: 'Round Brilliant',
    facetProfile: '58 ideal facets for maximum return',
    priceMultiplier: 1.0,
  },
  'emerald-cut': {
    id: 'emerald-cut',
    name: 'Emerald Cut',
    facetProfile: 'Architectural hall-of-mirrors step facets',
    priceMultiplier: 1.06,
  },
  oval: {
    id: 'oval',
    name: 'Oval Brilliant',
    facetProfile: 'Elongated fiery silhouette',
    priceMultiplier: 1.04,
  },
  pear: {
    id: 'pear',
    name: 'Pear Teardrop',
    facetProfile: 'Sculpted taper for graceful light play',
    priceMultiplier: 1.08,
  },
  cushion: {
    id: 'cushion',
    name: 'Antique Cushion',
    facetProfile: 'Pillow-soft corners with deep fire',
    priceMultiplier: 1.03,
  },
};

export const SETTINGS: Record<SettingStyle, SettingSpec> = {
  cathedral: {
    id: 'cathedral',
    name: 'Cathedral Solitaire',
    description: 'Elevated twin arches framing the center stone with six sculptural claws.',
    priceSurcharge: 0,
    allowsEngraving: true,
    supportedCategories: ['rings', 'necklaces', 'earrings', 'bracelets'],
  },
  'pave-halo': {
    id: 'pave-halo',
    name: 'Micro-Pavé Halo',
    description: 'Hand-set collar of colorless VVS1 melee diamonds amplifying perceived size.',
    priceSurcharge: 1250,
    allowsEngraving: true,
    supportedCategories: ['rings', 'necklaces', 'earrings'],
  },
  bezel: {
    id: 'bezel',
    name: 'Atelier Bezel',
    description: 'Continuous protective rim wrapping the girdle in clean modernist geometry.',
    priceSurcharge: 420,
    allowsEngraving: true,
    supportedCategories: ['rings', 'necklaces', 'bracelets'],
  },
  trilogy: {
    id: 'trilogy',
    name: 'Past-Present-Future Trilogy',
    description: 'Tapered side diamonds flanking the center stone in timeless harmony.',
    priceSurcharge: 1850,
    allowsEngraving: true,
    supportedCategories: ['rings'],
  },
  'knife-edge': {
    id: 'knife-edge',
    name: 'Knife-Edge Gallery',
    description: 'Faceted architectural shank tapering to a crisp luminous ridge.',
    priceSurcharge: 280,
    allowsEngraving: false,
    supportedCategories: ['rings', 'bracelets'],
  },
};

export const CARAT_OPTIONS = [0.75, 1.0, 1.5, 2.0, 2.5, 3.0];

export const RING_SIZES = ['4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];
export const NECKLACE_SIZES = ['16"', '18"', '20"', '22"'];
export const BRACELET_SIZES = ['6.0"', '6.5"', '7.0"', '7.5"'];
export const EARRING_SIZES = ['Standard', 'Petite'];

export const RING_SIZE_GUIDE = [
  { us: '4', uk: 'H', eu: '46.8', mm: '14.9 mm', circ: '46.8 mm' },
  { us: '5', uk: 'J½', eu: '49.3', mm: '15.7 mm', circ: '49.3 mm' },
  { us: '6', uk: 'L½', eu: '51.9', mm: '16.5 mm', circ: '51.9 mm' },
  { us: '7', uk: 'N½', eu: '54.4', mm: '17.3 mm', circ: '54.4 mm' },
  { us: '8', uk: 'P½', eu: '57.0', mm: '18.1 mm', circ: '57.0 mm' },
  { us: '9', uk: 'R½', eu: '59.5', mm: '18.9 mm', circ: '59.5 mm' },
  { us: '10', uk: 'T½', eu: '62.1', mm: '19.8 mm', circ: '62.1 mm' },
];

export const PRODUCTS: JewelryProduct[] = [
  {
    id: 'prod-celeste-solitaire',
    slug: 'celeste-cathedral-solitaire',
    name: 'Céleste Cathedral Solitaire',
    collection: 'Lumière Bridal',
    category: 'rings',
    occasion: ['engagement', 'anniversary'],
    description: 'An architectural six-claw cathedral solitaire engineered to lift light beneath every facet.',
    story: 'Forged in our Place Vendôme-inspired workshop, the Céleste balances gossamer knife-turned arches with generous gold weight. Every prong tip is hand-burnished into a soft talon so light circulates freely through the pavilion.',
    image: '/images/ring.jpg',
    imagePosition: 'center center',
    basePrice: 2400,
    defaultMetal: 'yellow-gold',
    defaultGemstone: 'diamond',
    defaultShape: 'round',
    defaultCarat: 1.5,
    defaultSetting: 'cathedral',
    defaultSize: '6',
    sizes: RING_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 22,
    certification: 'GIA',
    weightGrams: 5.4,
    featured: true,
    badge: 'Signature',
    modelType: 'ring',
  },
  {
    id: 'prod-solstice-emerald',
    slug: 'solstice-emerald-pendant',
    name: 'Solstice Sapphire Pendant',
    collection: 'Nocturne High Jewelry',
    category: 'necklaces',
    occasion: ['gala', 'anniversary', 'everyday'],
    description: 'Step-cut royal Ceylon sapphire framed in a diamond micro-pavé halo on a fluid box chain.',
    story: 'Suspended from a hand-linked chain with three adjustable anchor rings, the Solstice pendant captures deep twilight fire with an open gallery back designed to sit effortlessly at the collarbone.',
    image: '/images/necklace.jpg',
    imagePosition: 'center center',
    basePrice: 3100,
    defaultMetal: 'white-gold',
    defaultGemstone: 'sapphire',
    defaultShape: 'emerald-cut',
    defaultCarat: 2.0,
    defaultSetting: 'pave-halo',
    defaultSize: '18"',
    sizes: NECKLACE_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 14,
    certification: 'GIA',
    weightGrams: 6.8,
    featured: true,
    badge: 'Atelier Pick',
    modelType: 'necklace',
  },
  {
    id: 'prod-vermeil-ruby-drops',
    slug: 'aureole-ruby-drop-earrings',
    name: 'Auréole Ruby Drop Earrings',
    collection: 'Maison Heritage',
    category: 'earrings',
    occasion: ['gala', 'wedding', 'anniversary'],
    description: 'Architectural Deco-inspired rose gold drops cradling matched pear-cut Burmese rubies.',
    story: 'Balanced for whisper-light evening wear, each articulated frame sways delicately to ignite crimson flashes across micro-pavé diamond contours.',
    image: '/images/earrings.jpg',
    imagePosition: 'center center',
    basePrice: 3600,
    defaultMetal: 'rose-gold',
    defaultGemstone: 'ruby',
    defaultShape: 'pear',
    defaultCarat: 1.5,
    defaultSetting: 'pave-halo',
    defaultSize: 'Standard',
    sizes: EARRING_SIZES,
    allowsEngraving: false,
    maxEngravingChars: 0,
    certification: 'GIA',
    weightGrams: 9.2,
    featured: true,
    badge: 'Limited',
    modelType: 'earrings',
  },
  {
    id: 'prod-imperial-tennis',
    slug: 'imperial-emerald-cuff-bracelet',
    name: 'Impérial Emerald & Diamond Bracelet',
    collection: 'Nocturne High Jewelry',
    category: 'bracelets',
    occasion: ['gala', 'anniversary', 'wedding'],
    description: 'Fluid platinum articulation pairing matched step-cut emeralds with colorless VVS diamonds.',
    story: 'Individually hinged for silk-like drape along the wrist, concealed beneath a precision double-safety box clasp stamped Pt950.',
    image: '/images/bracelet.jpg',
    imagePosition: 'center center',
    basePrice: 5200,
    defaultMetal: 'platinum',
    defaultGemstone: 'emerald',
    defaultShape: 'emerald-cut',
    defaultCarat: 2.0,
    defaultSetting: 'bezel',
    defaultSize: '6.5"',
    sizes: BRACELET_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 18,
    certification: 'IGI',
    weightGrams: 18.4,
    featured: true,
    badge: 'High Jewelry',
    modelType: 'bracelet',
  },
  {
    id: 'prod-lumiere-halo',
    slug: 'lumiere-pave-halo-ring',
    name: 'Lumière Pavé Halo Ring',
    collection: 'Lumière Bridal',
    category: 'rings',
    occasion: ['engagement', 'wedding'],
    description: 'Cushion-cut natural diamond crowned by a razor-thin micro-pavé diamond halo.',
    story: 'Sixty-two micro-set diamonds wrap the basket and split shank, creating an uninterrupted halo of scintillation from every angle.',
    image: '/images/ring.jpg',
    imagePosition: '50% 42%',
    basePrice: 2850,
    defaultMetal: 'platinum',
    defaultGemstone: 'diamond',
    defaultShape: 'cushion',
    defaultCarat: 2.0,
    defaultSetting: 'pave-halo',
    defaultSize: '6',
    sizes: RING_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 22,
    certification: 'GIA',
    weightGrams: 6.1,
    modelType: 'ring',
  },
  {
    id: 'prod-verona-trilogy',
    slug: 'verona-emerald-trilogy-ring',
    name: 'Verona Trilogy Ring',
    collection: 'Maison Heritage',
    category: 'rings',
    occasion: ['anniversary', 'engagement', 'gala'],
    description: 'Classic three-stone composition centering a vivid Colombian emerald between crisp side stones.',
    story: 'A tribute to enduring devotion, pairing past, present, and future stones inside a low-slung architectural gallery.',
    image: '/images/ring.jpg',
    imagePosition: '50% 48%',
    basePrice: 2950,
    defaultMetal: 'yellow-gold',
    defaultGemstone: 'emerald',
    defaultShape: 'emerald-cut',
    defaultCarat: 1.5,
    defaultSetting: 'trilogy',
    defaultSize: '6.5',
    sizes: RING_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 22,
    certification: 'IGI',
    weightGrams: 6.6,
    modelType: 'ring',
  },
  {
    id: 'prod-atelier-bezel',
    slug: 'seraphine-bezel-sapphire-ring',
    name: 'Séraphine Bezel Ring',
    collection: 'Modernist Line',
    category: 'rings',
    occasion: ['everyday', 'engagement', 'anniversary'],
    description: 'Contemporary satin-edged bezel encasing an oval sapphire in fluid gold.',
    story: 'Designed for effortless everyday permanence, shielding the stone girdle in a sculpted sweep of solid precious metal.',
    image: '/images/ring.jpg',
    imagePosition: '50% 38%',
    basePrice: 2200,
    defaultMetal: 'rose-gold',
    defaultGemstone: 'sapphire',
    defaultShape: 'oval',
    defaultCarat: 1.0,
    defaultSetting: 'bezel',
    defaultSize: '6',
    sizes: RING_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 22,
    certification: 'GIA',
    weightGrams: 5.8,
    modelType: 'ring',
  },
  {
    id: 'prod-nocturne-locket',
    slug: 'nocturne-solitaire-diamond-pendant',
    name: 'Nocturne Floating Solitaire',
    collection: 'Modernist Line',
    category: 'necklaces',
    occasion: ['everyday', 'wedding', 'anniversary'],
    description: 'Pure teardrop diamond suspended effortlessly from an invisible gallery bail.',
    story: 'Minimalism at its purest—zero visual clutter, allowing natural daylight and candlelight to ignite unrestricted fire.',
    image: '/images/necklace.jpg',
    imagePosition: '50% 56%',
    basePrice: 2350,
    defaultMetal: 'yellow-gold',
    defaultGemstone: 'diamond',
    defaultShape: 'pear',
    defaultCarat: 1.0,
    defaultSetting: 'cathedral',
    defaultSize: '18"',
    sizes: NECKLACE_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 14,
    certification: 'GIA',
    weightGrams: 4.5,
    modelType: 'necklace',
  },
  {
    id: 'prod-vespera-studs',
    slug: 'vespera-diamond-drop-earrings',
    name: 'Vespera Solitaire Earrings',
    collection: 'Lumière Bridal',
    category: 'earrings',
    occasion: ['wedding', 'everyday', 'gala'],
    description: 'Sculpted low-profile drops featuring matched round brilliant stones in platinum.',
    story: 'Engineered with precision La Poussette locking backs for total peace of mind from morning vows to midnight gala.',
    image: '/images/earrings.jpg',
    imagePosition: '50% 60%',
    basePrice: 2700,
    defaultMetal: 'platinum',
    defaultGemstone: 'diamond',
    defaultShape: 'round',
    defaultCarat: 1.0,
    defaultSetting: 'cathedral',
    defaultSize: 'Standard',
    sizes: EARRING_SIZES,
    allowsEngraving: false,
    maxEngravingChars: 0,
    certification: 'GIA',
    weightGrams: 5.1,
    modelType: 'earrings',
  },
  {
    id: 'prod-riviere-tennis',
    slug: 'riviere-diamond-tennis-bracelet',
    name: 'Rivière Tennis Bracelet',
    collection: 'Lumière Bridal',
    category: 'bracelets',
    occasion: ['wedding', 'anniversary', 'gala', 'everyday'],
    description: 'Seamless ribbon of hand-matched brilliant diamonds resting flush on the wrist.',
    story: 'Each link is chamfered by hand to prevent turning, maintaining an unbroken line of luminous scintillation.',
    image: '/images/bracelet.jpg',
    imagePosition: '30% 65%',
    basePrice: 4800,
    defaultMetal: 'white-gold',
    defaultGemstone: 'diamond',
    defaultShape: 'round',
    defaultCarat: 1.5,
    defaultSetting: 'cathedral',
    defaultSize: '6.5"',
    sizes: BRACELET_SIZES,
    allowsEngraving: true,
    maxEngravingChars: 18,
    certification: 'GIA',
    weightGrams: 14.2,
    modelType: 'bracelet',
  },
];

export function getProductBySlug(slug: string): JewelryProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

/**
 * Rule-based compatibility validation for metal/stone/setting/engraving combinations.
 */
export function validateConfiguration(
  product: JewelryProduct,
  config: JewelryConfiguration
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 1. Emerald + Tension/Knife-Edge fragility rule
  if (config.gemstone === 'emerald' && config.setting === 'knife-edge') {
    issues.push({
      id: 'emerald-knife-edge',
      severity: 'error',
      field: 'setting',
      message:
        'Colombian Emeralds (7.5–8 Mohs) require protective framing and cannot be set in an exposed Knife-Edge gallery. Choose Atelier Bezel or Cathedral.',
      suggestedFix: { setting: 'bezel' },
      fixLabel: 'Switch to Atelier Bezel',
    });
  }

  // 2. Large carat (>= 2.5ct) Emerald-Cut or Pear in Rose Gold softness notice (recommend Platinum/Bezel for prongs)
  if (config.carat >= 2.5 && config.setting === 'pave-halo' && config.metal === 'rose-gold' && product.category === 'rings') {
    issues.push({
      id: 'large-carat-rose-pave',
      severity: 'warning',
      field: 'metal',
      message:
        'For center stones 2.5 ct and above with a micro-pavé halo, our master setters recommend Platinum 950 prongs for superior long-term grip.',
      suggestedFix: { metal: 'platinum' },
      fixLabel: 'Upgrade to Platinum 950',
    });
  }

  // 3. Trilogy strictly requires ring silhouette
  if (config.setting === 'trilogy' && product.category !== 'rings') {
    issues.push({
      id: 'trilogy-category',
      severity: 'error',
      field: 'setting',
      message: 'The Past-Present-Future Trilogy setting is crafted exclusively for rings.',
      suggestedFix: { setting: 'cathedral' },
      fixLabel: 'Use Cathedral Setting',
    });
  }

  // 4. Pear + Bezel on high-carat emerald blocks sharp tip stress
  if (config.gemstone === 'emerald' && config.shape === 'pear' && config.setting === 'bezel') {
    issues.push({
      id: 'emerald-pear-bezel',
      severity: 'error',
      field: 'shape',
      message:
        'Closing a full bezel around a Pear-cut Emerald stresses the delicate point. Select Emerald Cut or switch to a Cathedral prong setting.',
      suggestedFix: { shape: 'emerald-cut' },
      fixLabel: 'Switch to Emerald Cut',
    });
  }

  // 5. Knife-Edge does not allow inner engraving
  if (config.setting === 'knife-edge' && config.engraving.trim().length > 0) {
    issues.push({
      id: 'knife-edge-engraving',
      severity: 'error',
      field: 'engraving',
      message: 'The tapered Knife-Edge inner profile cannot accommodate hand-engraved script.',
      suggestedFix: { engraving: '' },
      fixLabel: 'Clear Engraving',
    });
  }

  // 6. Ruby + White Gold subtle aesthetic pairing note
  if (config.gemstone === 'ruby' && config.shape === 'emerald-cut' && config.carat >= 3.0) {
    issues.push({
      id: 'ruby-high-carat-inquiry',
      severity: 'warning',
      field: 'carat',
      message: 'Unheated 3.0 ct+ Burmese Rubies are private-allocation rarities; concierge sourcing lead time is 3–4 weeks.',
    });
  }

  return issues;
}

/**
 * Dynamic pricing engine accounting for base craftsmanship, metal alloy, gemstone carat weight,
 * cut multiplier, setting complexity, size material delta, and bespoke engraving.
 */
export function calculatePrice(
  product: JewelryProduct,
  config: JewelryConfiguration
): PriceBreakdown {
  const metalSpec = METALS[config.metal];
  const gemSpec = GEMSTONES[config.gemstone];
  const shapeSpec = CUT_SHAPES[config.shape];
  const settingSpec = SETTINGS[config.setting];

  // Carat curve: rare larger stones carry exponential scarcity premium
  const caratFactor = Math.pow(config.carat, 1.38);
  const gemstoneCost = Math.round(
    (gemSpec.basePricePerCarat * caratFactor * shapeSpec.priceMultiplier) / 10
  ) * 10;

  const metalAdjustment = Math.round(
    product.basePrice * (metalSpec.multiplier - 1) + metalSpec.baseSurcharge
  );

  const settingCost = settingSpec.priceSurcharge;

  // Larger ring/chain/bracelet sizes require slightly more precious metal
  const sizeIndex = Math.max(0, product.sizes.indexOf(config.size));
  const defaultIdx = Math.max(0, product.sizes.indexOf(product.defaultSize));
  const sizeDeltaSteps = Math.max(0, sizeIndex - defaultIdx);
  const sizeAdjustment = sizeDeltaSteps * (config.metal === 'platinum' ? 65 : 35);

  const engravingCost = config.engraving.trim().length > 0 ? 120 : 0;

  const total =
    product.basePrice +
    metalAdjustment +
    gemstoneCost +
    settingCost +
    sizeAdjustment +
    engravingCost;

  return {
    basePrice: product.basePrice,
    metalAdjustment,
    gemstoneCost,
    settingCost,
    sizeAdjustment,
    engravingCost,
    total,
  };
}

export function generateSKU(product: JewelryProduct, config: JewelryConfiguration): string {
  const catCode = product.category.slice(0, 2).toUpperCase();
  const metalCode = {
    'yellow-gold': 'YG18',
    'rose-gold': 'RG18',
    'white-gold': 'WG18',
    platinum: 'PT95',
  }[config.metal];
  const gemCode = config.gemstone.slice(0, 3).toUpperCase();
  const shapeCode = config.shape.slice(0, 2).toUpperCase();
  const ctCode = Math.round(config.carat * 100).toString().padStart(3, '0');
  const setCode = config.setting.slice(0, 2).toUpperCase();
  return `AUR-${catCode}-${metalCode}-${gemCode}${shapeCode}${ctCode}-${setCode}`;
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
