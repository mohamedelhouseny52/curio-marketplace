import { Lab } from "@/features/workspace/lab";
import { experimentService, initialLabRequest, labService } from "@/services/engineering";

export const metadata = { title: "Search lab" };
export default async function Page() {
  const [experiments, example] = await Promise.all([experimentService.list(), labService.run(initialLabRequest, "NLP")]);
  return <Lab kind="NLP" experiments={experiments} example={example} />;
}
