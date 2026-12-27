# Aurelia merge plan

Reference: `waqarsyd/aurelia-jewelry`, commit `aba01507fac97a23692e57cb8362285d3e43178d`. The working directory returned “not a git repository” and its Git directory was empty. The verified pre-merge source snapshot is in `scratch/aurelia-merge/pre-aurelia-merge.tar.gz` with SHA-256 `cbc21d1074f719f3505b03ff1bd82f574adb6e49fd7b8e9b3fbdba6a32aa6915`. The reference clone is in ignored scratch space.

## Current site only

- Keep the eight pieces, their SKU and slug mappings, product imagery, demo price formulas, current validation, and the existing bag, saved-design, draft, and inquiry behavior. Retain `/piece/[sku]` redirects.
- Keep the five-chapter pinned Solitaire Study, six named parts and reversible offsets, synchronized labels and camera, one GSAP/Lenis loop, reduced-motion/photo fallbacks, and guarded native scrolling outside the story. Keep the per-product Explode/Assemble viewer, keyboard camera controls, and the current real WebXR/optional native asset handoffs.
- Keep local Cormorant/DM Sans, the dark theme, the existing icon, the nine WebP images, the three local HDRs, and the local Draco/Basis decoders.

## Reference only

- Map all ten reference products, their descriptions, collection information, cost model, default configurations, occasions, size ranges and engraving limits into the same catalog and store. Add Cushion, Micro-Pavé Halo, Trilogy, and Knife-Edge, and model the corresponding jewelry details. Keep numbers, metal/stone identities, and reference product slugs stable.
- Add `/catalog` and `/configure/[slug]` compatibility routes with category/design query parameters, and keep the direct product query options. Port sorting, the maximum-price slider, alloy previews, reference featured pieces, collection pillars, and the atelier, anatomy and certification entry points.
- Bring over the explicit configured SKU, itemized pricing, narrower compatibility guidance and suggested fixes, selectable international sizing, 3/4/crown/profile/engraving viewpoints, auto-rotation, and the copy-design-link action. Use the current viewer, overlays and data flow.
- Add saving a selected alloy preview, moving a saved design into the bag, reopening a bag item's exact design, and the reference's reservation and consultation form variants using the current drawer. Keep the existing inquiry mode. Import the reference browser-storage records into the current store on first use when present.
- Preserve all reference public assets under collision-free paths, plus its favicon separately. This includes five JPEGs (ring, necklace, earrings, bracelet, atelier) and five SVGs (file, globe, Next, Vercel, window). The reference has no tracked GLB, glTF, HDR, texture, or USDZ. The framework SVGs remain static assets.

## Present in both

- Both use Next.js App Router, TypeScript, Tailwind, Three.js/Fiber/Drei, GSAP/Lenis, Framer Motion and Lucide. Keep the current working versions, Webpack/PostCSS pipeline, lockfile, and single Three.js resolution. Adapt state to the existing provider and visuals to current CSS, so Zustand, the reference-only Turbopack loader, extra lint tooling, and a second font pipeline are unnecessary.
- Keep the current header, accessible drawers, footer, product route, searchable filters, cart and wishlists as the common surfaces. Add reference collection and service navigation, metadata, design controls and sizing/AR content there. Represent certification/provenance, salons and checkout as demo information pending real records or integration.
- Preserve the flagship study and its existing offsets and camera. Adapt the reference hero alloy/stone preview and pavé anatomy link into the existing landing experience. Keep the current ring assembly and local HDR rig, enhance the extra setting meshes and category-specific models, and reuse the reference treatment of metal finish, facet silhouettes, fill lighting and engraved lettering where compatible.
- Verify original product prices and storage alongside the ten new products and compatibility routes. Verify forward/reverse scrubbing and canvas teardown, focus and overflow restoration, query links, image fallback and mobile layout, reference option pricing, engraving, all drawer flows, old-store migration, and valid asset paths. Run TypeScript and the production build, then remove only the isolated reference clone.

## Reference catalog inventory

- Céleste Cathedral Solitaire at `/product/celeste-cathedral-solitaire`
- Solstice Sapphire Pendant at `/product/solstice-emerald-pendant`
- Auréole Ruby Drop Earrings at `/product/aureole-ruby-drop-earrings`
- Impérial Emerald & Diamond Bracelet at `/product/imperial-emerald-cuff-bracelet`
- Lumière Pavé Halo Ring at `/product/lumiere-pave-halo-ring`
- Verona Trilogy Ring at `/product/verona-emerald-trilogy-ring`
- Séraphine Bezel Ring at `/product/seraphine-bezel-sapphire-ring`
- Nocturne Floating Solitaire at `/product/nocturne-solitaire-diamond-pendant`
- Vespera Solitaire Earrings at `/product/vespera-diamond-drop-earrings`
- Rivière Tennis Bracelet at `/product/riviere-diamond-tennis-bracelet`

### Where overlapping components landed

| Reference area | Unified implementation |
| --- | --- |
| Routes, Navbar, Footer and BrandMark | App Router aliases, the existing brand/header, expanded shared navigation, and the local asset namespace |
| Global CSS, fonts, Next and Tailwind configs | Existing token, font, and build system with scoped Maison additions |
| HeroShowcase, HeroCanvas, ExplodedShowcase and ExplodedCanvas | The flagship scene, live hero previews, existing timeline and a direct link to the exploded Pavé Halo |
| LightingRig, geometry, materials and JewelryModel | Local HDRs and six-part ring assembly, with Maison cut/setting geometry, fill lights and the three reference non-ring model families |
| ProductCard and CatalogClient | The shared catalog, precise alloy previews, category and occasion links, price limit and sort |
| ConfiguratorView, ConfiguratorCanvas, CertificationPanel, RingSizeModal and ARModal | The shared configurator and canvas, camera presets and rotation, detailed metadata, selectable international sizing and design-link sharing |
| CartDrawer, WishlistDrawer, CheckoutModal and Zustand store | The existing React provider, focus-trapped drawers and pricing snapshots, plus supported legacy storage migration and local reservation and consultation |
| SmoothScrollProvider and useIsClient | Existing scoped GSAP/Lenis lifecycle, fallback and hydration-safe state initialization |

## Verification and cleanup

- The production build and standalone TypeScript check passed. The landing, catalog, original Solitaire, and imported Pavé Halo returned HTTP 200 from the production server.
- Chromium confirmed matching projected positions for all six parts after forward and reverse scroll, as well as client-side navigation from the landing page through the catalog and product studio and back. The ring settings, lighting and camera controls reused one product canvas. The imported pendant, earrings and bracelet rendered without browser console errors. No active canvas lost its WebGL context during the tested navigation.
- Browser checks also covered photo fallback, mobile navigation and hero previews, exact configured SKUs in the cart, pricing, warnings, engraving, saved designs, storage migration, shared links, sizing and the demo checkout. Checkout requires a backend for real transactions. Device-native AR requires a supported device and model assets.
- All 24 original public assets and both dependency manifests matched the checkpoint. All 11 copied assets matched the reference. The isolated clone was removed after verification. The source checkpoint remains available.
