import { Suspense } from "react";
import { CatalogRoute } from "@/features/market/catalog";
import { ProductSkeleton } from "@/components/site/states";
import { productService } from "@/services/catalog";

export const metadata = { title: "Search" };
export default async function Page() {
  const [catalog, categories] = await Promise.all([productService.list(), productService.categories()]);
  return <Suspense fallback={<div className="site-width page-space"><h1>Search results</h1><ProductSkeleton count={6} /></div>}><CatalogRoute catalog={catalog} categories={categories} search /></Suspense>;
}
