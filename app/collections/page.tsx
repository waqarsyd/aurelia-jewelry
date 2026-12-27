import type { Metadata } from "next";
import { categories } from "../../data/products";
import { routeQuery, type RouteQuery } from "../../data/route-query";
import { Storefront } from "../../components/shop/Storefront";

export const metadata: Metadata = { title: "The Collections | Aurelia Fine Jewelry" };

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<RouteQuery> }) {
  const slug = routeQuery(await searchParams).get("category")?.toLowerCase();
  const category = categories.find((item) => item.toLowerCase() === slug) ?? "All Jewelry";
  return <Storefront key={category} initialCategory={category} />;
}
