import { defaultPrompt, embeddings, experiments, interactionOverview, languageModels, report, searchEvaluation, searchMethods } from "@/mocks/engineering";
import { pipelineFixture } from "@/mocks/pipeline";
import { sleep } from "@/lib/utils";
import { searchService } from "./discovery";
import type { Experiment, ExperimentKind, LabRequest, LabResult, MetricReport } from "@/types/engineering";

export const metricsService = {
  async get(): Promise<MetricReport> { return report; },
  async interactionOverview(): Promise<{ name: string; value: number }[]> { return interactionOverview; },
};
export const experimentService = {
  async list(): Promise<Experiment[]> { return experiments; },
  create(input: { name: string; kind: ExperimentKind; model: string; result: string }): Experiment {
    return { ...input, id: "exp-" + crypto.randomUUID().slice(0, 8), date: new Date().toISOString(), simulated: true };
  },
};
export const initialLabRequest: LabRequest = {
  query: searchService.example, method: "Hybrid search", embedding: embeddings[0],
  model: languageModels[0], prompt: defaultPrompt,
};
export const labService = {
  methods: searchMethods, embeddingModels: embeddings, languageModels, defaultPrompt,
  async run(input: LabRequest, kind: "NLP" | "GenAI"): Promise<LabResult> {
    await sleep(360);
    const search = await searchService.search(input.query, { immediate: true });
    const evaluation = searchEvaluation.find((item) => item.method === input.method) ?? searchEvaluation[0];
    const stages = pipelineFixture(input, search, evaluation);
    const experiment = experimentService.create({ name: input.query, kind, model: kind === "GenAI" ? input.model : input.method, result: kind === "GenAI" ? search.ranked.length + " references" : "NDCG@10 " + evaluation.ndcg });
    return { query: input.query, method: input.method, stages, evaluation: searchEvaluation, experiment, simulated: true };
  },
};
