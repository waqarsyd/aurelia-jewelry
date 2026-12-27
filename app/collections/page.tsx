import React from 'react';
import type { Metadata } from 'next';
import { CatalogClient } from '@/components/shop/CatalogClient';

export const metadata: Metadata = {
  title: 'Collections | Aurelia Fine Jewelry',
  description:
    'Filter sculptural rings, necklaces, earrings, and bracelets by precious metal, certified gemstone, occasion, and price.',
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return <CatalogClient initialCategory={params.category ?? 'all'} />;
}
