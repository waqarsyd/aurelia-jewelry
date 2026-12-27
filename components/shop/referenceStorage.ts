import { designOptions, defaultConfiguration, isProductConfiguration, products } from "../../data/products";
import { makeDesign, type CartItem, type Design } from "./design";

export function importReferenceDesigns(value: unknown, mode: "cart" | "wishlist"): Design[] | CartItem[] {
  if (!value || typeof value !== "object" || !("state" in value) || !value.state || typeof value.state !== "object") return [];
  const rows = (value.state as Record<string, unknown>)[mode];
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row): (Design | CartItem)[] => {
    if (!row || typeof row !== "object") return [];
    const product = products.find((item) => item.maison && (item.sku === row.productId || item.slug === row.slug));
    const price = mode === "cart" ? row.unitPrice : row.price;
    if (!product || typeof price !== "number" || !Number.isFinite(price) || price < 0) return [];
    const query = new URLSearchParams();
    for (const field of ["metal", "gemstone", "shape", "carat", "setting", "size", "engraving"]) {
      if (typeof row[field] === "string" || typeof row[field] === "number") query.set(field, String(row[field]));
    }
    const config = { ...defaultConfiguration(product), ...designOptions(product, query) };
    if (!isProductConfiguration(product, config)) return [];
    const design = { ...makeDesign(product, config), price };
    return mode === "cart"
      ? Number.isInteger(row.quantity) && row.quantity > 0 ? [{ ...design, quantity: row.quantity }] : []
      : [design];
  });
}
