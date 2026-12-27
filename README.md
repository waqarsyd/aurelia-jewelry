# Aurelia Fine Jewelry

A Next.js storefront with a WebGL jewelry studio and a local mock inquiry flow.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm start
```

The scroll-driven Solitaire Study is at `/` and the storefront catalog is at `/collections`. The full customizer is at `/product/aurelia-solitaire`, with a canonical slug for each catalog piece. Legacy `/piece/[sku]` URLs redirect to their corresponding product. Quick and full customization share a draft per SKU, and drafts, bag contents, and saved designs persist in browser storage.

## Jewelry assets

The catalog and configuration rules live in `data/products.ts`. Entries use procedural jewelry by default. To supply an optimized glTF or GLB, add the model under `public/models` and set the product’s `model.glb` to its public URL. Add `model.usdz` to enable the iOS Quick Look link. A GLB can open in Android Scene Viewer. A compatible WebXR browser can preview the live configuration through the product viewer. Keep each asset under 4 MB and test it on the devices you support.

Draco and Basis/KTX2 decoders load locally when needed. Set `extras.materialRole` on glTF mesh nodes to `metal` or `gemstone` to allow material changes. The asset should be centered near the origin. Set `model.scale` if it needs normalization. The procedural model handles shape, setting, size, carat, and engraving geometry edits. The studio applies the new configuration to the viewer and includes it in the saved design and bag.

The checkout preview keeps the inquiry in memory. Checkout and certification are demo flows. The bundled WebXR mode is a scale preview. USDZ Quick Look uses an asset supplied for the piece.

## Solitaire Study

The chapter boundaries in `components/story/choreography.ts` drive the part offsets, editorial panels, and camera pass. GSAP ScrollTrigger scrubs the timeline while Lenis and the fixed canvas share the GSAP ticker. The same timeline is sampled in either direction. On ring product pages the Explode view switch runs the same part offsets inside the orbit viewer, with native page scrolling. Reduced-motion mode keeps the ring assembled and uses native scrolling.

To use a Blender or Rhino export, place the compressed GLB in `public/models` and set `NEXT_PUBLIC_AURELIA_ASSEMBLY_GLB=/models/your-ring.glb` before building. Export at the procedural scale with the shank centered at the origin and the crown along +Y. Keep the six animated nodes in separate sibling groups with applied transforms. Name them `CenterDiamond`, `Prongs`, `BasketGallery`, `SideAccentStones`, `BandShank`, and `InnerEngravingRing`, or set the corresponding aliases in `data/ring-model.ts`. The animated part wrappers and camera retain their existing timing. The procedural assembly supplies sizing and engraving geometry.

## Maison collection merge

The catalog includes the eight original pieces and the ten-piece Maison collection from `waqarsyd/aurelia-jewelry` at `aba0150`. Original product prices and draft keys are preserved. Maison pieces use the reference atelier pricing and compatibility rules through the same product and shopping interfaces.

`/catalog?category=rings` opens the filtered collections page. `/configure/<slug>` goes to the product page and carries valid design query options, including `explode=1`. The AR panel can copy a link with the current configuration. The existing browser bag and wishlist keys remain canonical. If the reference browser store is present on the same origin, its compatible records are copied into the shared store once.

The consultation and reservation options run locally as demos. Photography and icons from the reference are under `public/reference`. The imported set has no bundled model or AR files. See [the merge plan](./AURELIA-MERGE-PLAN.md) for the source audit.
