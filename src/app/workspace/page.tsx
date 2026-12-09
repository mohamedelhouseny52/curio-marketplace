import { Overview } from "@/features/workspace/overview";
import { experimentService, metricsService } from "@/services/engineering";

export default async function Page() {
  const [report, experiments] = await Promise.all([metricsService.get(), experimentService.list()]);
  return <Overview report={report} experiments={experiments} />;
}
