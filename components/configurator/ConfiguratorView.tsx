'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Heart,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  ShoppingBag,
  Sun,
  Sunset,
  View,
} from 'lucide-react';
import {
  calculatePrice,
  CARAT_OPTIONS,
  CUT_SHAPES,
  formatUSD,
  GEMSTONES,
  generateSKU,
  METALS,
  SETTINGS,
  validateConfiguration,
  type CutShape,
  type GemstoneId,
  type JewelryConfiguration,
  type JewelryProduct,
  type LightingPreset,
  type MetalId,
  type SettingStyle,
} from '@/data/products';
import type { CameraViewId } from '@/components/three/ConfiguratorCanvas';
import { useStore } from '@/store/useStore';
import { RingSizeModal } from './RingSizeModal';
import { ARModal } from './ARModal';
import { CertificationPanel } from './CertificationPanel';

const ConfiguratorCanvas = dynamic(
  () =>
    import('@/components/three/ConfiguratorCanvas').then(
      (m) => m.ConfiguratorCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex flex-col items-center justify-center canvas-skeleton">
        <div className="h-8 w-8 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin mb-3" />
        <span className="editorial-kicker text-[10px]">Preparing 3D Studio</span>
      </div>
    ),
  }
);

interface ConfiguratorViewProps {
  product: JewelryProduct;
  initialMetal?: MetalId;
  initialGemstone?: GemstoneId;
  initialExplode?: boolean;
}

const LIGHTING_PRESETS: { id: LightingPreset; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'studio', label: 'Studio', icon: Sunset },
  { id: 'day', label: 'Day', icon: Sun },
  { id: 'evening', label: 'Evening', icon: Moon },
];

export function ConfiguratorView({
  product,
  initialMetal,
  initialGemstone,
  initialExplode = false,
}: ConfiguratorViewProps) {
  const [config, setConfig] = useState<JewelryConfiguration>({
    productId: product.id,
    slug: product.slug,
    metal: initialMetal && METALS[initialMetal] ? initialMetal : product.defaultMetal,
    gemstone:
      initialGemstone && GEMSTONES[initialGemstone]
        ? initialGemstone
        : product.defaultGemstone,
    shape: product.defaultShape,
    carat: product.defaultCarat,
    setting: product.defaultSetting,
    size: product.defaultSize,
    engraving: '',
  });

  const [lighting, setLighting] = useState<LightingPreset>('studio');
  const [autoRotate, setAutoRotate] = useState(true);
  const [explode, setExplode] = useState(initialExplode && product.modelType === 'ring');
  const [cameraView, setCameraView] = useState<CameraViewId>('hero');
  const [resetSignal, setResetSignal] = useState(0);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [arModalOpen, setArModalOpen] = useState(false);

  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const price = useMemo(() => calculatePrice(product, config), [product, config]);
  const sku = useMemo(() => generateSKU(product, config), [product, config]);
  const issues = useMemo(
    () => validateConfiguration(product, config),
    [product, config]
  );
  const hasBlockingError = issues.some((i) => i.severity === 'error');

  const isSaved = wishlist.some(
    (w) =>
      w.productId === product.id &&
      w.metal === config.metal &&
      w.gemstone === config.gemstone &&
      w.shape === config.shape &&
      w.carat === config.carat &&
      w.setting === config.setting
  );

  const isLightBackdrop = lighting === 'day';

  const availableSettings = useMemo(
    () =>
      (Object.keys(SETTINGS) as SettingStyle[]).filter((id) =>
        SETTINGS[id].supportedCategories.includes(product.category)
      ),
    [product.category]
  );

  const handleUpdate = <K extends keyof JewelryConfiguration>(
    field: K,
    value: JewelryConfiguration[K]
  ) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleEngravingChange = (val: string) => {
    const trimmed = val.slice(0, product.maxEngravingChars);
    const wasEmpty = config.engraving.trim().length === 0;
    handleUpdate('engraving', trimmed);
    if (product.modelType === 'ring' && wasEmpty && trimmed.trim().length > 0) {
      setAutoRotate(false);
      setCameraView('engraving');
      setResetSignal((n) => n + 1);
    }
  };

  const handleResetView = () => {
    setCameraView('hero');
    setResetSignal((n) => n + 1);
  };

  const handleAddToCart = () => {
    if (hasBlockingError) return;
    addToCart({
      sku,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      category: product.category,
      metal: config.metal,
      gemstone: config.gemstone,
      shape: config.shape,
      carat: config.carat,
      setting: config.setting,
      size: config.size,
      engraving: config.engraving.trim(),
      unitPrice: price.total,
    });
  };

  const cameraButtons: { id: CameraViewId; label: string }[] =
    product.modelType === 'ring'
      ? [
          { id: 'hero', label: '3/4 View' },
          { id: 'crown', label: 'Crown' },
          { id: 'profile', label: 'Profile' },
          { id: 'engraving', label: 'Inside Band' },
        ]
      : [
          { id: 'hero', label: 'Front' },
          { id: 'crown', label: 'Detail' },
          { id: 'profile', label: 'Side' },
        ];

  return (
    <div className="min-h-screen bg-[#0B0A09] pt-20">
      {/* Main Split-Screen Atelier */}
      <div className="mx-auto max-w-[1600px] grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Sticky Interactive 3D Viewport */}
        <section className="lg:col-span-7 xl:col-span-8 lg:sticky lg:top-20 h-[56vh] min-h-[420px] sm:h-[64vh] lg:h-[calc(100vh-5rem)] relative overflow-hidden border-b lg:border-b-0 lg:border-r border-[rgba(245,240,230,0.09)]">
          <ConfiguratorCanvas
            modelType={product.modelType}
            metal={config.metal}
            gemstone={config.gemstone}
            shape={config.shape}
            carat={config.carat}
            setting={config.setting}
            engraving={config.engraving}
            glbUrl={product.glbUrl}
            lighting={lighting}
            autoRotate={autoRotate}
            explode={explode}
            cameraView={cameraView}
            resetSignal={resetSignal}
            fallbackImage={product.image}
          />

          {/* Top Bar Overlays */}
          <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-6 flex items-start justify-between gap-4 pointer-events-none">
            <Link
              href="/collections"
              className={`pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] backdrop-blur-md border transition-colors ${
                isLightBackdrop
                  ? 'bg-[#F5F0E6]/80 border-[#1A1815]/15 text-[#1A1815] hover:border-[#8E7039]'
                  : 'bg-[#0B0A09]/70 border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#C9A86A]'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.4} />
              Collections
            </Link>

            {/* Studio Lighting Toggle */}
            <div
              className={`pointer-events-auto inline-flex items-center p-1 backdrop-blur-md border ${
                isLightBackdrop
                  ? 'bg-[#F5F0E6]/85 border-[#1A1815]/15'
                  : 'bg-[#0B0A09]/75 border-[rgba(245,240,230,0.14)]'
              }`}
              role="group"
              aria-label="Studio lighting environment"
            >
              {LIGHTING_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const active = lighting === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    id={`lighting-${preset.id}`}
                    onClick={() => setLighting(preset.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? 'bg-[#C9A86A] text-[#0B0A09] font-medium'
                        : isLightBackdrop
                        ? 'text-[#3A352C] hover:text-[#0B0A09]'
                        : 'text-[#C8C0B2] hover:text-[#F5F0E6]'
                    }`}
                  >
                    <Icon className="h-3 w-3" strokeWidth={1.5} />
                    <span className="hidden sm:inline">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Controls Overlay */}
          <div className="absolute bottom-4 inset-x-4 sm:bottom-6 sm:inset-x-6 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
            {/* Camera Viewpoint Presets */}
            <div
              className={`pointer-events-auto inline-flex flex-wrap items-center gap-1 p-1 backdrop-blur-md border ${
                isLightBackdrop
                  ? 'bg-[#F5F0E6]/85 border-[#1A1815]/15'
                  : 'bg-[#0B0A09]/75 border-[rgba(245,240,230,0.14)]'
              }`}
            >
              {cameraButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setAutoRotate(false);
                    setCameraView(btn.id);
                    setResetSignal((n) => n + 1);
                  }}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                    cameraView === btn.id
                      ? 'bg-[#C9A86A] text-[#0B0A09] font-medium'
                      : isLightBackdrop
                      ? 'text-[#3A352C] hover:text-[#0B0A09]'
                      : 'text-[#C8C0B2] hover:text-[#F5F0E6]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Utility Controls: Explode/Assemble, Auto-rotate, Reset View, AR Try-On */}
            <div className="pointer-events-auto flex items-center gap-2">
              {product.modelType === 'ring' && (
                <button
                  type="button"
                  id="toggle-explode-btn"
                  aria-pressed={explode}
                  onClick={() => {
                    setExplode((prev) => {
                      const next = !prev;
                      if (next) {
                        setCameraView('hero');
                        setResetSignal((n) => n + 1);
                      }
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] backdrop-blur-md border transition-colors ${
                    explode
                      ? 'bg-[#C9A86A] border-[#C9A86A] text-[#0B0A09] font-medium'
                      : isLightBackdrop
                      ? 'bg-[#F5F0E6]/85 border-[#1A1815]/15 text-[#1A1815] hover:border-[#8E7039]'
                      : 'bg-[#0B0A09]/75 border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#C9A86A]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{explode ? 'Assemble' : 'Explode'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-label={autoRotate ? 'Pause rotation' : 'Resume auto-rotation'}
                title={autoRotate ? 'Pause rotation' : 'Auto-rotate'}
                className={`p-2.5 backdrop-blur-md border transition-colors ${
                  isLightBackdrop
                    ? 'bg-[#F5F0E6]/85 border-[#1A1815]/15 text-[#1A1815] hover:border-[#8E7039]'
                    : 'bg-[#0B0A09]/75 border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#C9A86A]'
                }`}
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset camera view"
                title="Reset view"
                className={`p-2.5 backdrop-blur-md border transition-colors ${
                  isLightBackdrop
                    ? 'bg-[#F5F0E6]/85 border-[#1A1815]/15 text-[#1A1815] hover:border-[#8E7039]'
                    : 'bg-[#0B0A09]/75 border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#C9A86A]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                id="try-ar-btn"
                onClick={() => setArModalOpen(true)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] backdrop-blur-md border transition-colors ${
                  isLightBackdrop
                    ? 'bg-[#1A1815] border-[#1A1815] text-[#F5F0E6] hover:bg-[#3A352C]'
                    : 'bg-[#0B0A09]/80 border-[#C9A86A]/65 text-[#E2C893] hover:bg-[#C9A86A] hover:text-[#0B0A09]'
                }`}
              >
                <View className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">Try On in AR</span>
              </button>
            </div>
          </div>

          {/* Subtle drag hint anchored discreetly top-left under back link */}
          <div
            className={`hidden md:block pointer-events-none absolute top-[4.5rem] left-6 text-[9px] uppercase tracking-[0.24em] ${
              isLightBackdrop ? 'text-[#3A352C]/60' : 'text-[#F5F0E6]/42'
            }`}
          >
            Drag to rotate · Scroll to zoom
          </div>
        </section>

        {/* RIGHT: Bespoke Atelier Configuration Panel */}
        <section className="lg:col-span-5 xl:col-span-4 px-6 sm:px-8 xl:px-10 py-10 space-y-9 bg-[#0E0D0B]">
          {/* Product Header & Live Price */}
          <div className="space-y-3 pb-7 border-b border-[rgba(245,240,230,0.1)]">
            <div className="flex items-center justify-between gap-2">
              <span className="editorial-kicker text-[10px]">{product.collection}</span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#8C8476] font-mono">
                {sku}
              </span>
            </div>

            <h1 className="font-display text-4xl font-light text-[#F5F0E6] leading-[1.08]">
              {product.name}
            </h1>
            <p className="text-xs text-[#C8C0B2] leading-relaxed">
              {product.description}
            </p>

            <div className="pt-3 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-display text-4xl text-[#E2C893] tabular-nums">
                  {formatUSD(price.total)}
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8C8476] mt-0.5">
                  Includes {GEMSTONES[config.gemstone].certification} Certification &amp; Courier
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBreakdown((v) => !v)}
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-[#C8C0B2] hover:text-[#C9A86A]"
              >
                Breakdown
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showBreakdown ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showBreakdown && (
                <motion.dl
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden pt-3 text-xs space-y-1.5 border-t border-[rgba(245,240,230,0.08)]"
                >
                  <div className="flex justify-between text-[#8C8476]">
                    <dt>Atelier Craftsmanship</dt>
                    <dd className="tabular-nums text-[#F5F0E6]">{formatUSD(price.basePrice)}</dd>
                  </div>
                  <div className="flex justify-between text-[#8C8476]">
                    <dt>{METALS[config.metal].name}</dt>
                    <dd className="tabular-nums text-[#F5F0E6]">
                      {price.metalAdjustment > 0 ? `+${formatUSD(price.metalAdjustment)}` : 'Included'}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#8C8476]">
                    <dt>
                      {config.carat.toFixed(2)}ct {GEMSTONES[config.gemstone].name.replace('Natural ', '')} ({CUT_SHAPES[config.shape].name})
                    </dt>
                    <dd className="tabular-nums text-[#F5F0E6]">+{formatUSD(price.gemstoneCost)}</dd>
                  </div>
                  {price.settingCost > 0 && (
                    <div className="flex justify-between text-[#8C8476]">
                      <dt>{SETTINGS[config.setting].name}</dt>
                      <dd className="tabular-nums text-[#F5F0E6]">+{formatUSD(price.settingCost)}</dd>
                    </div>
                  )}
                  {price.sizeAdjustment > 0 && (
                    <div className="flex justify-between text-[#8C8476]">
                      <dt>Additional Metal (Size {config.size})</dt>
                      <dd className="tabular-nums text-[#F5F0E6]">+{formatUSD(price.sizeAdjustment)}</dd>
                    </div>
                  )}
                  {price.engravingCost > 0 && (
                    <div className="flex justify-between text-[#8C8476]">
                      <dt>Hand Engraving</dt>
                      <dd className="tabular-nums text-[#F5F0E6]">+{formatUSD(price.engravingCost)}</dd>
                    </div>
                  )}
                </motion.dl>
              )}
            </AnimatePresence>
          </div>

          {/* Rule-Based Validation Notices */}
          <AnimatePresence>
            {issues.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-2.5"
              >
                {issues.map((issue) => (
                  <div
                    key={issue.id}
                    role="alert"
                    className={`p-3.5 border text-xs leading-relaxed flex gap-3 ${
                      issue.severity === 'error'
                        ? 'bg-[#2A1414]/60 border-[#B84A4A]/60 text-[#F2D5D5]'
                        : 'bg-[#261F13]/70 border-[#C9A86A]/45 text-[#E8D5B0]'
                    }`}
                  >
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        issue.severity === 'error' ? 'text-[#E06C6C]' : 'text-[#C9A86A]'
                      }`}
                      strokeWidth={1.5}
                    />
                    <div className="space-y-2 flex-1">
                      <p>{issue.message}</p>
                      {issue.suggestedFix && issue.fixLabel && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, ...issue.suggestedFix }))
                          }
                          className="text-[10px] uppercase tracking-[0.18em] underline underline-offset-4 hover:text-white"
                        >
                          {issue.fixLabel}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* 1. Precious Metal Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                01 · Precious Metal
              </span>
              <span className="text-xs text-[#F5F0E6]">
                {METALS[config.metal].name}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(METALS) as MetalId[]).map((mId) => {
                const spec = METALS[mId];
                const active = config.metal === mId;
                return (
                  <button
                    key={mId}
                    type="button"
                    id={`metal-${mId}`}
                    onClick={() => handleUpdate('metal', mId)}
                    className={`flex items-center gap-3 p-3 border text-left transition-all ${
                      active
                        ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                        : 'border-[rgba(245,240,230,0.1)] bg-[#141310] hover:border-[rgba(245,240,230,0.28)]'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full shrink-0 border border-white/20"
                      style={{ background: spec.swatchGradient }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-[#F5F0E6] truncate">{spec.shortName}</p>
                      <p className="text-[10px] text-[#8C8476]">{spec.hallmark}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Gemstone Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                02 · Center Gemstone
              </span>
              <span className="text-xs text-[#F5F0E6]">
                {GEMSTONES[config.gemstone].name}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(GEMSTONES) as GemstoneId[]).map((gId) => {
                const spec = GEMSTONES[gId];
                const active = config.gemstone === gId;
                return (
                  <button
                    key={gId}
                    type="button"
                    id={`gemstone-${gId}`}
                    onClick={() => handleUpdate('gemstone', gId)}
                    className={`flex items-center gap-3 p-3 border text-left transition-all ${
                      active
                        ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                        : 'border-[rgba(245,240,230,0.1)] bg-[#141310] hover:border-[rgba(245,240,230,0.28)]'
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full shrink-0 border border-white/25"
                      style={{
                        backgroundColor: spec.swatchHex,
                        boxShadow: active ? `0 0 12px ${spec.swatchHex}66` : undefined,
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-[#F5F0E6] truncate">
                        {spec.id[0].toUpperCase() + spec.id.slice(1)}
                      </p>
                      <p className="text-[10px] text-[#8C8476]">{spec.certification} · {spec.hardness}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Cut Shape & Carat Weight */}
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  03 · Cut &amp; Silhouette
                </span>
                <span className="text-xs text-[#F5F0E6]">
                  {CUT_SHAPES[config.shape].name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CUT_SHAPES) as CutShape[]).map((sId) => (
                  <button
                    key={sId}
                    type="button"
                    onClick={() => handleUpdate('shape', sId)}
                    className={`px-3.5 py-2 text-[11px] border transition-colors ${
                      config.shape === sId
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#F5F0E6]'
                        : 'border-[rgba(245,240,230,0.12)] text-[#C8C0B2] hover:border-[rgba(245,240,230,0.3)]'
                    }`}
                  >
                    {CUT_SHAPES[sId].name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  04 · Carat Weight
                </span>
                <span className="text-xs text-[#F5F0E6] tabular-nums">
                  {config.carat.toFixed(2)} ct
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {CARAT_OPTIONS.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => handleUpdate('carat', ct)}
                    className={`py-2 text-xs tabular-nums border transition-colors ${
                      config.carat === ct
                        ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0B0A09] font-medium'
                        : 'border-[rgba(245,240,230,0.12)] text-[#C8C0B2] hover:border-[rgba(245,240,230,0.3)]'
                    }`}
                  >
                    {ct.toFixed(ct % 1 === 0 ? 1 : 2)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Setting / Band Style */}
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              05 · Setting Architecture
            </span>
            <div className="space-y-2">
              {availableSettings.map((sId) => {
                const spec = SETTINGS[sId];
                const active = config.setting === sId;
                return (
                  <button
                    key={sId}
                    type="button"
                    id={`setting-${sId}`}
                    onClick={() => handleUpdate('setting', sId)}
                    className={`w-full p-3.5 border text-left transition-colors ${
                      active
                        ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                        : 'border-[rgba(245,240,230,0.1)] bg-[#141310] hover:border-[rgba(245,240,230,0.28)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F5F0E6]">{spec.name}</span>
                      <span className="text-[11px] text-[#C9A86A] tabular-nums">
                        {spec.priceSurcharge > 0 ? `+${formatUSD(spec.priceSurcharge)}` : 'Included'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8C8476] mt-1 leading-relaxed">
                      {spec.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Size Selector + Guide Modal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                06 · {product.category === 'rings' ? 'Ring Size (US)' : 'Size / Length'}
              </span>
              {product.category === 'rings' && (
                <button
                  type="button"
                  id="open-size-guide-btn"
                  onClick={() => setSizeModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#C8C0B2] hover:text-[#C9A86A] underline underline-offset-4"
                >
                  <Ruler className="h-3 w-3" />
                  Size Guide
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleUpdate('size', sz)}
                  className={`min-w-11 px-3 py-2 text-xs border transition-colors ${
                    config.size === sz
                      ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0B0A09] font-medium'
                      : 'border-[rgba(245,240,230,0.12)] text-[#C8C0B2] hover:border-[rgba(245,240,230,0.3)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Live Engraving Preview Input */}
          {product.allowsEngraving && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  07 · Live Engraving (+$120)
                </span>
                <span className="text-[10px] text-[#8C8476] tabular-nums">
                  {config.engraving.length}/{product.maxEngravingChars}
                </span>
              </div>
              <input
                type="text"
                id="engraving-input"
                value={config.engraving}
                onChange={(e) => handleEngravingChange(e.target.value)}
                disabled={config.setting === 'knife-edge'}
                placeholder={
                  config.setting === 'knife-edge'
                    ? 'Unavailable on Knife-Edge profile'
                    : 'e.g. Forever · 22.12.26'
                }
                className="w-full bg-[#141310] border border-[rgba(245,240,230,0.14)] px-4 py-3 text-sm italic font-display text-[#E2C893] placeholder:text-[#666055] placeholder:not-italic focus:outline-none focus:border-[#C9A86A] disabled:opacity-45"
              />
              {config.engraving.trim().length > 0 && product.modelType === 'ring' && (
                <p className="text-[11px] text-[#8C8476]">
                  Live serif engraving rendered inside the lower arch of your 3D ring.
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                id="add-to-bag-btn"
                disabled={hasBlockingError}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2.5 bg-[#C9A86A] text-[#0B0A09] py-4 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#E2C893] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                {hasBlockingError ? 'Resolve Compatibility' : `Add to Bag · ${formatUSD(price.total)}`}
              </button>

              <button
                type="button"
                id="save-design-btn"
                onClick={() =>
                  toggleWishlist({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    image: product.image,
                    metal: config.metal,
                    gemstone: config.gemstone,
                    shape: config.shape,
                    carat: config.carat,
                    setting: config.setting,
                    size: config.size,
                    engraving: config.engraving.trim(),
                    price: price.total,
                  })
                }
                aria-label="Save design to wishlist"
                className={`px-4 border transition-colors flex items-center justify-center ${
                  isSaved
                    ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#C9A86A]'
                    : 'border-[rgba(245,240,230,0.18)] text-[#F5F0E6] hover:border-[#C9A86A]'
                }`}
              >
                <Heart
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  fill={isSaved ? '#C9A86A' : 'none'}
                />
              </button>
            </div>
            <p className="text-[10px] text-center text-[#8C8476] tracking-[0.06em]">
              Made to order · Ships insured within 10–14 business days
            </p>
          </div>

          {/* Certification, Hallmarks & Care */}
          <CertificationPanel
            metal={config.metal}
            gemstone={config.gemstone}
            sku={sku}
            weightGrams={product.weightGrams}
          />
        </section>
      </div>

      {/* Modals */}
      <RingSizeModal
        isOpen={sizeModalOpen}
        currentSize={config.size}
        onSelectSize={(sz) => handleUpdate('size', sz)}
        onClose={() => setSizeModalOpen(false)}
      />

      <ARModal
        isOpen={arModalOpen}
        productName={product.name}
        sku={sku}
        metal={config.metal}
        gemstone={config.gemstone}
        carat={config.carat}
        glbUrl={product.glbUrl}
        onClose={() => setArModalOpen(false)}
      />
    </div>
  );
}
