export type Split = "Train" | "Validation" | "Test";
export interface Scores { precision: number; recall: number; f1: number; auc: number; precisionAtK: number; recallAtK: number; ndcgAtK: number }
export interface ModelMetrics {
  id: string; name: string; family: string; latencyMs: number; confidence: number;
  splits: Record<Split, Scores>; atK: { k: number; precisionAtK: number; recallAtK: number; ndcgAtK: number }[];
  loss: { epoch: number; train: number; validation: number }[];
  confusion: [[number, number], [number, number]];
  importance: { feature: string; value: number }[];
}
export interface MetricReport {
  simulated: boolean; models: ModelMetrics[];
  dataset: { name: string; products: number; customers: number; interactions: number; splits: { name: Split; value: number }[] };
  segments: { name: string; value: number }[];
  integrations: { name: string; status: string }[];
}
export type ExperimentKind = "ML" | "NLP" | "GenAI";
export interface Experiment { id: string; name: string; kind: ExperimentKind; model: string; date: string; result: string; simulated: boolean }
export interface PipelineStage { name: string; input: unknown; output: unknown; latencyMs: number | null; metrics: Record<string, number | string> }
export interface LabRequest { query: string; method: string; embedding: string; model: string; prompt: string }
export interface LabResult {
  query: string; method: string; stages: PipelineStage[]; simulated: boolean;
  evaluation: { method: string; ndcg: number; mrr: number; latencyMs: number }[];
  experiment: Experiment;
}
