import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getProductBySlug,
  PRODUCTS,
  type GemstoneId,
  type MetalId,
} from '@/data/products';
import { ConfiguratorView } from '@/components/configurator/ConfiguratorView';

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: 'Piece Not Found | Aurelia Fine Jewelry' };
  }
  return {
    title: `${product.name} — 3D Configurator | Aurelia Fine Jewelry`,
    description: product.description,
  };
}

export default async function ProductConfiguratorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ metal?: string; gemstone?: string; explode?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <ConfiguratorView
      product={product}
      initialMetal={query.metal as MetalId | undefined}
      initialGemstone={query.gemstone as GemstoneId | undefined}
      initialExplode={query.explode === '1' || query.explode === 'true'}
    />
  );
}
