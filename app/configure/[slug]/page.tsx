import { notFound, redirect } from "next/navigation";
import { productHref, products } from "../../../data/products";
import { routeQuery, type RouteQuery } from "../../../data/route-query";

export default async function Page({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<RouteQuery>;
}) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const query = routeQuery(await searchParams).toString();
  redirect(query ? `${productHref(product)}?${query}` : productHref(product));
}
