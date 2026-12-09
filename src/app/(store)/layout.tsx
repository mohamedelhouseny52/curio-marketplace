import { StoreShell } from "@/layouts/store-shell";
import { productService, userService } from "@/services/catalog";
import { searchService } from "@/services/discovery";
import { CommerceProvider } from "@/features/market/commerce";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [categories, user] = await Promise.all([productService.categories(), userService.get()]);
  return <CommerceProvider user={user}><StoreShell categories={categories} suggestions={searchService.suggestions}>{children}</StoreShell></CommerceProvider>;
}
