import { assistantPrompts, bundles, defaultQuery, predictionFixtures, recommendations, replies, searchFixtures, searchSuggestions } from "@/mocks/discovery";
import { sleep } from "@/lib/utils";
import { productService } from "./catalog";
import type { Message, Prediction, RecommendationRequest, RecommendationResult, SearchResponse, StreamEvent } from "@/types/market";

export const recommendationService = {
  async get(input: RecommendationRequest): Promise<RecommendationResult> {
    const anchor = input.productId ?? input.viewedIds?.[0];
    const product = anchor ? await productService.get(anchor) : null;
    const catalog = await productService.list();
    let ids = recommendations[input.kind];
    if (input.kind === "bundle" && anchor) ids = bundles[anchor] ?? ids;
    if (product && (input.kind === "history" || input.kind === "content")) {
      const sameCategory = catalog.filter((item) => item.category === product.category).map((item) => item.id);
      ids = input.kind === "content" ? sameCategory : [...sameCategory, ...ids];
    }
    if (input.kind === "personalized" && input.preferredCategories?.length) {
      const preferred = catalog.filter((item) => input.preferredCategories?.includes(item.category));
      const leading = [...ids.filter((id) => preferred.some((item) => item.id === id)), ...preferred.map((item) => item.id)];
      ids = [...new Set(leading)].slice(0, 2).concat(ids, leading);
    }
    const selection = Array.from(new Set(ids)).filter((id) => id !== anchor).slice(0, input.limit ?? 4);
    return { kind: input.kind, items: await productService.getMany(selection), simulated: true };
  },
};
export const predictionService = {
  async get(productId: string): Promise<Prediction> {
    const [purchaseProbability, trendProbability, confidence, segment] = predictionFixtures[productId] ?? [.45, .57, .76, "Value seekers"];
    return { productId, purchaseProbability, trendProbability, confidence, segment, simulated: true };
  },
};
export const searchService = {
  example: defaultQuery,
  suggestions: searchSuggestions,
  async search(query: string, options: { immediate?: boolean } = {}): Promise<SearchResponse> {
    if (!options.immediate) await sleep(320);
    const cleaned = query.trim().toLowerCase().replace(/[.!?]+$/, "");
    const fixture = searchFixtures[cleaned] ?? searchFixtures[cleaned + "."];
    const recommendations = (await recommendationService.get({ kind: "personalized" })).items;
    if (fixture) {
      const ids = [...fixture.retrieved].sort((a, b) => a.position - b.position).map((hit) => hit.productId);
      return { query, intent: fixture.intent, retrieved: fixture.retrieved, ranked: await productService.getMany(ids), recommendations, simulated: true };
    }
    // Literal matching is the catalog fallback for queries without a fixture.
    const catalog = await productService.list();
    const ranked = cleaned ? catalog.filter((p) => [p.name, p.brand, p.category, p.summary].join(" ").toLowerCase().includes(cleaned)) : catalog;
    return {
      query, ranked, recommendations, simulated: true,
      intent: { goal: "Catalog lookup", categories: Array.from(new Set(ranked.map((p) => p.category))), budgetEGP: null, requirements: [] },
      retrieved: ranked.map((p, i) => ({ productId: p.id, retrievedPosition: i + 1, position: i + 1, similarity: null, rerankScore: null })),
    };
  },
};
export const conversationService = {
  prompts: assistantPrompts,
  async *stream(input: { conversationId: string; messages: Message[]; signal?: AbortSignal; simulateError?: boolean }): AsyncGenerator<StreamEvent> {
    await sleep(270);
    if (input.signal?.aborted) return;
    if (input.simulateError) throw new Error("The simulated response was interrupted. Try again.");
    const last = input.messages.at(-1)?.text.toLowerCase() ?? "";
    const previous = input.messages.findLast((message) => message.role === "assistant");
    const wasComparingAudio = previous?.products?.includes("form-studio") || previous?.products?.includes("form-buds");
    const reply = last.includes("battery") ? (wasComparingAudio ? replies.audioBattery : replies.battery)
      : /laptop|engineering/.test(last) ? replies.laptop
      : /audio|headphones|earbuds/.test(last) ? replies.audio
      : /accessor|desk/.test(last) ? replies.accessories : replies.fallback;
    for (const chunk of reply.text.match(/\S+\s*/g) ?? []) {
      if (input.signal?.aborted) return;
      yield { type: "delta", text: chunk };
      await sleep(19);
    }
    if (!input.signal?.aborted) yield { type: "done", message: { id: crypto.randomUUID(), role: "assistant", ...reply } };
  },
};
