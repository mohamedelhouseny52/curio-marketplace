import { Home } from "@/features/market/home";
import { productService } from "@/services/catalog";
import { recommendationService } from "@/services/discovery";

export default async function Page() {
  const [categories, products, recommended, trending] = await Promise.all([
    productService.categories(), productService.list(),
    recommendationService.get({ kind: "personalized" }), recommendationService.get({ kind: "trending" }),
  ]);
  return <Home categories={categories} recommended={recommended.items} trending={trending.items}
    offers={products.filter((product) => product.originalPrice).slice(0, 4)} />;
}
