import { notFound } from "next/navigation";
import { productService } from "@/services/catalog";
import { recommendationService } from "@/services/discovery";
import { ProductDetail } from "@/features/market/product-detail";

export async function generateStaticParams() {
  return (await productService.list()).map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const item = await productService.get((await params).id);
  return item ? { title: item.name, description: item.summary } : { title: "Product unavailable" };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, reviews, similar, bundle, alsoViewed] = await Promise.all([
    productService.get(id), productService.reviews(id),
    recommendationService.get({ productId: id, kind: "content" }),
    recommendationService.get({ productId: id, kind: "bundle", limit: 2 }),
    recommendationService.get({ productId: id, kind: "also-viewed" }),
  ]);
  if (!item) notFound();
  return <ProductDetail key={id} item={item} reviews={reviews} similar={similar.items} bundle={bundle.items} alsoViewed={alsoViewed.items} />;
}
