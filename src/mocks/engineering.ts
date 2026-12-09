import type { Experiment, MetricReport, ModelMetrics, Scores } from "@/types/engineering";

const score = (precision: number, recall: number, f1: number, auc: number, precisionAtK: number, recallAtK: number, ndcgAtK: number): Scores =>
  ({ precision, recall, f1, auc, precisionAtK, recallAtK, ndcgAtK });
const modelSeeds = [
  { id: "logistic", name: "Logistic Regression", family: "Baseline", latencyMs: 9, confidence: .79, test: score(.76,.7,.729,.81,.32,.45,.49), train: [.84,.62,.51,.44,.39,.35,.33,.31], validation: [.88,.68,.56,.48,.44,.40,.38,.37], confusion: [[742,158],[205,478]] },
  { id: "forest", name: "Random Forest", family: "Tree ensemble", latencyMs: 22, confidence: .86, test: score(.84,.78,.809,.88,.38,.53,.58), train: [.81,.57,.45,.37,.30,.26,.23,.21], validation: [.86,.63,.51,.43,.38,.35,.33,.32], confusion: [[798,102],[151,532]] },
  { id: "xgboost", name: "XGBoost", family: "Gradient boosting", latencyMs: 16, confidence: .91, test: score(.88,.84,.86,.94,.43,.59,.66), train: [.79,.55,.41,.33,.27,.23,.20,.18], validation: [.83,.62,.49,.40,.34,.30,.27,.25], confusion: [[822,78],[109,574]] },
  { id: "collaborative", name: "Collaborative Filtering", family: "Recommender", latencyMs: 35, confidence: .82, test: score(.79,.74,.764,.85,.47,.62,.67), train: [.87,.65,.54,.46,.39,.35,.32,.30], validation: [.91,.72,.60,.52,.46,.41,.39,.37], confusion: [[766,134],[178,505]] },
  { id: "neural", name: "Neural Recommender", family: "Two-tower", latencyMs: 43, confidence: .93, test: score(.9,.86,.88,.95,.52,.68,.74), train: [.82,.58,.43,.34,.27,.22,.18,.15], validation: [.86,.63,.50,.41,.34,.29,.25,.23], confusion: [[835,65],[96,587]] },
];
const models: ModelMetrics[] = modelSeeds.map((m, index) => ({
  id: m.id, name: m.name, family: m.family, latencyMs: m.latencyMs, confidence: m.confidence,
  splits: { Train: score(m.test.precision + .04, m.test.recall + .04, m.test.f1 + .04, m.test.auc + .03, m.test.precisionAtK + .04, m.test.recallAtK + .04, m.test.ndcgAtK + .04), Validation: score(m.test.precision + .01, m.test.recall + .01, m.test.f1 + .01, m.test.auc + .01, m.test.precisionAtK + .01, m.test.recallAtK + .01, m.test.ndcgAtK + .01), Test: m.test },
  atK: [5,10,20].map((k,i) => ({ k, precisionAtK: m.test.precisionAtK + (1-i)*.08, recallAtK: m.test.recallAtK + (i-1)*.1, ndcgAtK: m.test.ndcgAtK + (i-1)*.04 })),
  loss: m.train.map((train, i) => ({ epoch: i+1, train, validation: m.validation[i] })),
  confusion: m.confusion as ModelMetrics["confusion"],
  importance: [{feature: "Recent views",value:.31-index*.02},{feature: "Category affinity",value:.24+index*.02},{feature: "Price band",value:.19},{feature: "Cart frequency",value:.15},{feature: "Brand affinity",value:.11}],
}));
export const report: MetricReport = {
  simulated: true, models,
  dataset: { name: "Curio sample interactions", products: 1248, customers: 8640, interactions: 128000, splits: [{ name: "Train", value: 102400 }, { name: "Validation", value: 12800 }, { name: "Test", value: 12800 }] },
  segments: [{name:"Workspace buyers",value:38},{name:"Audio enthusiasts",value:26},{name:"Value seekers",value:22},{name:"Mobile-first",value:14}],
  integrations: ["Catalog and profile", "Event ingestion", "Recommendations and predictions", "Search and re-ranking", "Conversation stream", "Metrics and experiments"].map(name=>({name,status:"Mock adapter"})),
};
export const experiments: Experiment[] = [
  { id: "exp-024", name: "Purchase propensity", kind: "ML", model: "XGBoost", date: "2026-12-08T10:00:00Z", result: "ROC-AUC 0.94", simulated: true },
  { id: "exp-023", name: "Hybrid relevance", kind: "NLP", model: "Hybrid search", date: "2026-12-07T10:00:00Z", result: "NDCG@10 0.83", simulated: true },
  { id: "exp-022", name: "Personalized top 10", kind: "ML", model: "Neural Recommender", date: "2026-12-05T10:00:00Z", result: "Recall@10 0.68", simulated: true },
  { id: "exp-021", name: "Grounded assistant", kind: "GenAI", model: "Prompt A", date: "2026-12-04T10:00:00Z", result: "Groundedness 0.91", simulated: true },
];
export const searchMethods = ["Keyword search", "BM25 search", "Semantic search", "Hybrid search", "Vector similarity search", "Cross-Encoder re-ranking", "RAG pipelines", "LLM-based ranking", "Fine-tuned language models"];
export const embeddings = ["Embedding A", "Embedding B", "Domain-tuned embedding"];
export const languageModels = ["Base language model", "Fine-tuned model", "Cross-Encoder"];
export const defaultPrompt = "Recommend only products in the supplied catalog. Explain the trade-offs using product specifications.";
export const interactionOverview = [
  { name: "Impressions", value: 48200 }, { name: "Product views", value: 26400 },
  { name: "Searches", value: 18200 }, { name: "Bag additions", value: 8200 },
  { name: "Purchases", value: 3600 },
];
export const searchEvaluation = [
  {method:"Keyword search",ndcg:.53,mrr:.60,latencyMs:12}, {method:"BM25 search",ndcg:.63,mrr:.69,latencyMs:22},
  {method:"Semantic search",ndcg:.76,mrr:.78,latencyMs:41}, {method:"Hybrid search",ndcg:.83,mrr:.85,latencyMs:54},
  {method:"Vector similarity search",ndcg:.74,mrr:.77,latencyMs:35}, {method:"Cross-Encoder re-ranking",ndcg:.88,mrr:.89,latencyMs:98},
  {method:"RAG pipelines",ndcg:.86,mrr:.88,latencyMs:260}, {method:"LLM-based ranking",ndcg:.84,mrr:.88,latencyMs:225},
  {method:"Fine-tuned language models",ndcg:.87,mrr:.91,latencyMs:186},
];
