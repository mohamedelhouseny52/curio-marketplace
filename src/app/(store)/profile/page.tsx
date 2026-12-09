import { Suspense } from "react";
import { Profile } from "@/features/market/profile";
import { ProductSkeleton } from "@/components/site/states";
import { productService, userService } from "@/services/catalog";

export const metadata = { title: "Your account" };
export default async function Page() {
  const [user, catalog, categories] = await Promise.all([userService.get(), productService.list(), productService.categories()]);
  return <Suspense fallback={<div className="site-width page-space"><h1>Your account</h1><ProductSkeleton /></div>}><Profile user={user} catalog={catalog} categories={categories} /></Suspense>;
}
