import { notFound } from "next/navigation";
import { ProductPage } from "../../../components/configurator/ProductPage";
import { routeQuery, type RouteQuery } from "../../../data/route-query";
import { designOptions, products } from "../../../data/products";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  return product ? { title: `${product.name} | Aurelia Fine Jewelry`, description: product.description, alternates: { canonical: `/product/${product.slug}` } } : {};
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<RouteQuery> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const query = routeQuery(await searchParams);
  return <ProductPage key={product.sku} product={product} seed={designOptions(product, query)} initialExplode={["1", "true"].includes(query.get("explode") ?? "")} />;
}
