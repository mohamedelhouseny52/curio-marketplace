import { MachineLearning } from "@/features/workspace/ml";
import { experimentService, metricsService } from "@/services/engineering";
import { productService } from "@/services/catalog";

export const metadata = { title: "Machine learning" };
export default async function Page() {
  const [report, experiments, catalog] = await Promise.all([metricsService.get(), experimentService.list(), productService.list()]);
  return <MachineLearning report={report} experiments={experiments} catalog={catalog} />;
}
