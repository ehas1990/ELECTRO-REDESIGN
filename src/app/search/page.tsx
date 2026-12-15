import React from "react";
import type { Metadata } from "next";
import { ProductCatalogView } from "@/components/shop/ProductCatalogView";

export const metadata: Metadata = {
  title: "Search Results",
  description: "Search electronics, brands, and accessories at Electro.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";

  return (
    <ProductCatalogView
      isSearchPage
      initialQuery={query}
    />
  );
}
