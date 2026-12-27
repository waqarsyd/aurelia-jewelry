import { priceFor, type Configuration, type Product } from "../../data/products";

export type Design = { id: string; sku: string; config: Configuration; price: number };
export type CartItem = Design & { quantity: number };

export function makeDesign(product: Product, config: Configuration): Design {
  return { id: JSON.stringify([product.sku, config.metal, config.stone, config.shape, config.carat, config.setting, config.size, config.engraving, ...(config.fit === undefined ? [] : [config.fit])]), sku: product.sku, config: { ...config }, price: priceFor(product, config) };
}
