import { notFound } from "next/navigation";

import { ProductDetailView } from "@/components/ProductDetail";
import type { ProductDetail } from "@/services/api";
import { serverApiBase } from "@/services/api";

async function loadProduct(id: string): Promise<ProductDetail> {
  const base = serverApiBase();
  const res = await fetch(`${base}/api/products/${id}/`, {
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`Product fetch failed: ${res.status}`);
  }
  return res.json() as Promise<ProductDetail>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const p = await loadProduct(id);
    return { title: `${p.name} · SmartRem` };
  } catch {
    return { title: "Товар · SmartRem" };
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await loadProduct(id);
  return <ProductDetailView product={product} />;
}
