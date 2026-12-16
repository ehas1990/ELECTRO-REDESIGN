import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogView } from "@/components/shop/ProductCatalogView";

export const metadata: Metadata = {
  title: "Shop All Electronics",
  description:
    "Browse smartphones, laptops, headphones, smartwatches, cameras, gaming gear, and accessories at Electro Oman.",
};

function ShopContent({
  filterParam,
  brandParam,
}: {
  filterParam?: string;
  brandParam?: string;
}) {
  const initialFilter =
    filterParam === "new"
      ? "new"
      : filterParam === "bestseller"
      ? "bestseller"
      : "all";

  return (
    <ProductCatalogView
      title="Shop All Electronics"
      description="Explore our full 2026 catalog of authentic electronics, backed by official warranty and fast delivery across Oman."
      initialFilter={initialFilter}
      initialBrand={brandParam}
      enableCompare={true}
    />
  );
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; brand?: string }>;
}) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="container-electro py-14 body-text">Loading catalog...</div>}>
      <ShopContent filterParam={params.filter} brandParam={params.brand} />
    </Suspense>
  );
}
