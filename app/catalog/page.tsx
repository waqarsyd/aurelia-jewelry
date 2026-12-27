import { redirect } from "next/navigation";
import { routeQuery, type RouteQuery } from "../../data/route-query";

export default async function Page({ searchParams }: { searchParams: Promise<RouteQuery> }) {
  const query = routeQuery(await searchParams).toString();
  redirect(query ? `/collections?${query}` : "/collections");
}
