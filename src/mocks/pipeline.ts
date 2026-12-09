import type { LabRequest, PipelineStage } from "@/types/engineering";
import type { SearchResponse } from "@/types/market";
import type { searchEvaluation } from "./engineering";

export function pipelineFixture(input: LabRequest, search: SearchResponse, evaluation: (typeof searchEvaluation)[number]): PipelineStage[] {
  const example = search.ranked[0];
  const context = search.ranked.map(({ id, name, price, specifications }) => ({ id, name, price, specifications }));
  const generated = example ? example.name + " is the first result in this demo. Check its specifications and price before choosing." : "No catalog products matched this example query.";
  return [
    { name: "User Query", input: { query: input.query }, output: { query: input.query.trim() }, latencyMs: 1, metrics: { characters: input.query.length } },
    { name: "Intent Extraction", input: { query: input.query }, output: search.intent, latencyMs: 8, metrics: { requirements: search.intent.requirements.length } },
    { name: "Embedding", input: { query: input.query, model: input.embedding }, output: { fixture: "demo-vector-01", preview: [.14, -.02, .81, -.23], dimensions: 384 }, latencyMs: 14, metrics: { dimensions: 384 } },
    { name: "Retrieval", input: { method: input.method, query: input.query }, output: search.retrieved, latencyMs: evaluation.latencyMs, metrics: { candidates: search.retrieved.length } },
    { name: "Ranking", input: search.retrieved, output: search.retrieved.map(({ productId, similarity }) => ({ productId, similarity })), latencyMs: 6, metrics: { ndcgAt10: evaluation.ndcg } },
    { name: "Re-ranking", input: { model: input.model, candidates: search.retrieved }, output: search.ranked.map((item, i) => ({ id: item.id, position: i + 1, score: search.retrieved.find((hit) => hit.productId === item.id)?.rerankScore ?? null })), latencyMs: 24, metrics: { mrr: evaluation.mrr } },
    { name: "Generation", input: { model: input.model, prompt: input.prompt, context }, output: { text: generated, references: context.map((item) => item.id) }, latencyMs: 156, metrics: { references: context.length } },
    { name: "Final Results", input: { query: input.query }, output: { products: context, text: generated }, latencyMs: 2, metrics: { results: context.length } },
  ];
}
