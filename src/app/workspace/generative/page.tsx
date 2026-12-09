import { Lab } from "@/features/workspace/lab";
import { experimentService, initialLabRequest, labService } from "@/services/engineering";

export const metadata = { title: "Generative AI playground" };
export default async function Page() {
  const [experiments, example] = await Promise.all([experimentService.list(), labService.run(initialLabRequest, "GenAI")]);
  return <Lab kind="GenAI" experiments={experiments} example={example} />;
}
