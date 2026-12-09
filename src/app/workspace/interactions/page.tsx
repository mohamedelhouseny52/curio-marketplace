import { Interactions } from "@/features/workspace/interactions";
import { productService } from "@/services/catalog";
import { metricsService } from "@/services/engineering";

export const metadata = { title: "Customer interactions" };
export default async function Page() {
  const [catalog, analytics] = await Promise.all([productService.list(), metricsService.interactionOverview()]);
  return <Interactions catalog={catalog} analytics={analytics} />;
}
