"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { defaultConfiguration, isProductConfiguration, productHref, products, validateConfiguration, type Configuration, type Product } from "../../data/products";
import { makeDesign, type CartItem, type Design } from "./design";
import { importReferenceDesigns } from "./referenceStorage";
import { Overlay } from "./Overlay";
import { Bag, Checkout, Wishlist } from "./Panels";

const keys = {
  bag: "aurelia-bag-v1",
  wishlist: "aurelia-wishlist-v1",
  drafts: "aurelia-drafts-v1",
};
type Snapshot = { bag: CartItem[]; wishlist: Design[]; drafts: Record<string, Configuration> };
type State = Snapshot & { loaded: boolean };
const initial: State = { bag: [], wishlist: [], drafts: {}, loaded: false };
type Action =
  | { type: "hydrate"; state: Snapshot }
  | { type: "draft"; sku: string; config: Configuration }
  | { type: "add" | "save"; design: Design }
  | { type: "remove"; id: string }
  | { type: "clear-bag" }
  | { type: "quantity"; id: string; quantity: number };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate": return { ...action.state, loaded: true };
    case "draft": return { ...state, drafts: { ...state.drafts, [action.sku]: action.config } };
    case "add": {
      const existing = state.bag.find((item) => item.id === action.design.id);
      return { ...state, bag: existing
        ? state.bag.map((item) => item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...state.bag, { ...action.design, quantity: 1 }] };
    }
    case "save": return { ...state, wishlist: state.wishlist.some((item) => item.id === action.design.id)
      ? state.wishlist.filter((item) => item.id !== action.design.id) : [...state.wishlist, action.design] };
    case "remove": return { ...state, wishlist: state.wishlist.filter((item) => item.id !== action.id) };
    case "clear-bag": return { ...state, bag: [] };
    case "quantity": return { ...state, bag: action.quantity > 0
      ? state.bag.map((item) => item.id === action.id ? { ...item, quantity: action.quantity } : item)
      : state.bag.filter((item) => item.id !== action.id) };
  }
}

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}

function isDesign(value: unknown): value is Design {
  if (!value || typeof value !== "object") return false;
  const design = value as Design;
  const product = products.find(({ sku }) => sku === design.sku);
  return !!product && typeof design.id === "string" && Number.isFinite(design.price) && design.price >= 0
    && !!design.config && isProductConfiguration(product, design.config);
}

const migrationKey = "aurelia-reference-imported-v1";
function readSnapshot(): Snapshot {
  const bag = read(keys.bag);
  const wishlist = read(keys.wishlist);
  const drafts = read(keys.drafts);
  const currentBag = Array.isArray(bag) ? bag.filter((item): item is CartItem =>
    isDesign(item) && "quantity" in item && Number.isInteger(item.quantity) && Number(item.quantity) > 0) : [];
  const currentWishlist = Array.isArray(wishlist) ? wishlist.filter(isDesign) : [];
  if (!read(migrationKey)) {
    const reference = read("aurelia-atelier-store-v1");
    for (const item of importReferenceDesigns(reference, "cart") as CartItem[]) {
      if (!currentBag.some(({ id }) => id === item.id)) currentBag.push(item);
    }
    for (const item of importReferenceDesigns(reference, "wishlist")) {
      if (!currentWishlist.some(({ id }) => id === item.id)) currentWishlist.push(item);
    }
  }
  return {
    bag: currentBag,
    wishlist: currentWishlist,
    drafts: drafts && typeof drafts === "object" ? Object.fromEntries(
      Object.entries(drafts).filter(([sku, config]) => {
        const product = products.find((item) => item.sku === sku);
        return product && config && typeof config === "object" && isProductConfiguration(product, config as Configuration);
      })
    ) : {},
  };
}

type Drawer = "bag" | "wishlist" | "checkout";
type Shop = {
  loaded: boolean;
  drafts: Snapshot["drafts"];
  wishlist: Design[];
  count: number;
  drawer: Drawer | null;
  openDrawer: (type: Drawer) => void;
  updateDraft: (sku: string, config: Configuration) => void;
  addToBag: (product: Product, config: Configuration) => void;
  toggleSave: (product: Product, config: Configuration) => void;
};
const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("ShopProvider is required.");
  return shop;
}

export function useConfiguration(product: Product, seed?: Partial<Configuration>) {
  const { drafts, loaded, updateDraft } = useShop();
  const defaults = useMemo(() => defaultConfiguration(product), [product]);
  const applyOnce = useRef("");
  const draft = drafts[product.sku] ?? defaults;
  const key = seed && Object.keys(seed).length ? JSON.stringify(seed) : "";
  const pending = Boolean(key && key !== applyOnce.current);
  useEffect(() => {
    if (!loaded || !pending) return;
    applyOnce.current = key;
    updateDraft(product.sku, { ...draft, ...seed });
  }, [draft, key, loaded, pending, product.sku, seed, updateDraft]);
  return [pending ? { ...draft, ...seed } : draft, (config: Configuration) => {
    if (key) applyOnce.current = key;
    updateDraft(product.sku, config);
  }] as const;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [active, setActive] = useState<{ type: Drawer; path: string } | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const drawer = active?.path === pathname ? active.type : null;
  const count = state.bag.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => { dispatch({ type: "hydrate", state: readSnapshot() }); }, []);
  useEffect(() => {
    if (!state.loaded) return;
    try {
      localStorage.setItem(keys.bag, JSON.stringify(state.bag));
      localStorage.setItem(keys.wishlist, JSON.stringify(state.wishlist));
      localStorage.setItem(keys.drafts, JSON.stringify(state.drafts));
      if (localStorage.getItem("aurelia-atelier-store-v1")) localStorage.setItem(migrationKey, "true");
    } catch { /* Keep the in-memory session when storage is unavailable. */ }
  }, [state]);

  useEffect(() => { setActive((current) => current?.path === pathname ? current : null); }, [pathname]);

  function openDrawer(type: Drawer) { setActive({ type, path: pathname }); }
  function closeDrawer() { setActive(null); }
  function updateDraft(sku: string, config: Configuration) { dispatch({ type: "draft", sku, config }); }
  function addToBag(product: Product, config: Configuration) {
    if (validateConfiguration(product, config)) return;
    dispatch({ type: "add", design: makeDesign(product, config) });
    openDrawer("bag");
  }
  function toggleSave(product: Product, config: Configuration) {
    if (validateConfiguration(product, config)) return;
    dispatch({ type: "save", design: makeDesign(product, config) });
  }
  function browse() { closeDrawer(); router.push("/collections#collections"); }
  function reopenDesign(design: Design) {
    const product = products.find(({ sku }) => sku === design.sku);
    if (!product) return;
    updateDraft(product.sku, design.config);
    closeDrawer();
    router.push(productHref(product));
  }

  return <ShopContext.Provider value={{ loaded: state.loaded, drafts: state.drafts, wishlist: state.wishlist, count, drawer, openDrawer, updateDraft, addToBag, toggleSave }}>
    <MotionConfig reducedMotion="user">
      {children}
      <AnimatePresence>
        {drawer && <Overlay key="shop-drawer" title={drawer === "bag" ? `Shopping bag (${count})` : drawer === "wishlist" ? "Saved designs" : "Private inquiry"} close={closeDrawer}>
          {drawer === "bag" && <Bag items={state.bag} onOpen={reopenDesign}
            adjust={(id, quantity) => dispatch({ type: "quantity", id, quantity })} onBrowse={browse} onCheckout={() => openDrawer("checkout")} />}
          {drawer === "wishlist" && <Wishlist items={state.wishlist} onBrowse={browse} onOpen={reopenDesign}
            onAdd={(design) => {
              const product = products.find(({ sku }) => sku === design.sku);
              if (product && !validateConfiguration(product, design.config)) {
                dispatch({ type: "add", design });
                openDrawer("bag");
              }
            }} onRemove={(id) => dispatch({ type: "remove", id })} />}
          {drawer === "checkout" && <Checkout items={state.bag} onReserve={() => dispatch({ type: "clear-bag" })} onBack={() => openDrawer("bag")} onDone={browse} />}
        </Overlay>}
      </AnimatePresence>
    </MotionConfig>
  </ShopContext.Provider>;
}
