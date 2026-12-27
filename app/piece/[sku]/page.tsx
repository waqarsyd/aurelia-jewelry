import { notFound, permanentRedirect } from "next/navigation";
import { productHref, products } from "../../../data/products";

export function generateStaticParams() {
  return products.map(({ sku }) => ({ sku }));
}

export default async function Page({ params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params;
  const product = products.find((item) => item.sku === sku);
  if (!product) notFound();
  permanentRedirect(productHref(product));
}
