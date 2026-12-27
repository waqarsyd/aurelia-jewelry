export type RouteQuery = Record<string, string | string[] | undefined>;

export function routeQuery(values: RouteQuery) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) {
    if (Array.isArray(value)) for (const item of value) query.append(name, item);
    else if (value !== undefined) query.set(name, value);
  }
  return query;
}
