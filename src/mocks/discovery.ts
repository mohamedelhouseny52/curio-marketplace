import type { RecommendationKind, SearchHit, SearchIntent } from "@/types/market";

export const defaultQuery = "I need a laptop for AI engineering under 40,000 EGP with good battery life.";
export const searchSuggestions = [defaultQuery, "Wireless headphones for travel", "Accessories for my desk"];
export const recommendations: Record<RecommendationKind, string[]> = {
  personalized: ["aero-14", "form-studio", "orbit-one", "tempo-watch"],
  collaborative: ["form-studio", "aero-dock", "form-buds", "aero-flow"],
  content: ["aero-flow", "aero-14", "aero-dock", "form-keys"],
  hybrid: ["aero-14", "form-studio", "form-keys", "tempo-active"],
  trending: ["form-buds", "orbit-lite", "form-keys", "tempo-active"],
  bundle: ["aero-dock", "form-pointer", "form-keys"],
  "also-viewed": ["orbit-one", "aero-flow", "form-pocket", "tempo-watch"],
  history: ["aero-flow", "aero-dock", "form-pointer", "form-keys"],
};
export const bundles: Record<string, string[]> = {
  "aero-14": ["aero-dock", "form-pointer"], "aero-flow": ["aero-dock", "form-keys"],
  "form-studio": ["form-pocket", "form-buds"], "orbit-one": ["form-buds", "tempo-watch"],
  "orbit-lite": ["form-buds", "tempo-active"], "tempo-watch": ["orbit-one", "form-buds"],
};
export const searchFixtures: Record<string, { intent: SearchIntent; retrieved: SearchHit[] }> = {
  [defaultQuery.toLowerCase()]: {
    intent: { goal: "Find a portable development laptop", categories: ["Laptops"], budgetEGP: 40000, requirements: ["AI engineering", "Long battery life"] },
    retrieved: [
      { productId: "aero-flow", retrievedPosition: 1, position: 2, similarity: 0.93, rerankScore: 0.87 },
      { productId: "aero-14", retrievedPosition: 2, position: 1, similarity: 0.91, rerankScore: 0.96 },
    ],
  },
  "wireless headphones for travel": {
    intent: { goal: "Find wireless audio for travel", categories: ["Audio"], budgetEGP: null, requirements: ["Wireless", "Portable", "Noise cancellation"] },
    retrieved: [
      { productId: "form-buds", retrievedPosition: 1, position: 2, similarity: .91, rerankScore: .88 },
      { productId: "form-studio", retrievedPosition: 2, position: 1, similarity: .9, rerankScore: .97 },
    ],
  },
  "accessories for my desk": {
    intent: { goal: "Find desk accessories", categories: ["Accessories"], budgetEGP: null, requirements: ["Desktop setup"] },
    retrieved: [
      { productId: "form-pointer", retrievedPosition: 1, position: 3, similarity: .9, rerankScore: .84 },
      { productId: "form-keys", retrievedPosition: 2, position: 1, similarity: .89, rerankScore: .95 },
      { productId: "aero-dock", retrievedPosition: 3, position: 2, similarity: .85, rerankScore: .91 },
    ],
  },
};
export const predictionFixtures: Record<string, [number, number, number, string]> = {
  "aero-14": [.72, .83, .91, "Workspace buyers"], "form-studio": [.68, .89, .87, "Audio enthusiasts"],
  "orbit-one": [.61, .75, .86, "Mobile-first"], "form-keys": [.58, .71, .83, "Value seekers"],
};
export const assistantPrompts = ["Help me pick a laptop", "Compare the battery life", "Find audio for working"];
export const replies = {
  laptop: { text: "I’d start with the **AeroBook 14** if you travel between workspaces. It weighs 1.28 kg and is rated for up to 16 hours of battery life.\n\nThe **FlowBook 15** gives you a larger display and 1 TB of storage at a lower price. Both have 16 GB of memory.\n\nDo you prefer a larger screen or a lighter bag?", products: ["aero-14", "aero-flow"], compare: true, followUps: ["Compare the battery life", "Show me useful accessories"] },
  battery: { text: "**AeroBook 14** is rated for up to **16 hours**, compared with **11 hours** for the FlowBook 15. The AeroBook is also 340 g lighter. Actual battery life depends on your workload.", products: ["aero-14", "aero-flow"], compare: true, followUps: ["Show me useful accessories"] },
  audio: { text: "For focused desk work, I’d pick the **Studio Wireless** for its over-ear fit and noise cancellation. If portability matters more, the **Air Buds Pro** come with a small charging case.", products: ["form-studio", "form-buds"], compare: true, followUps: ["Help me pick a laptop"] },
  audioBattery: { text: "The **Studio Wireless** is rated for up to **38 hours** on one charge. The **Air Buds Pro** are rated for up to **28 hours** with their charging case.", products: ["form-studio", "form-buds"], compare: true, followUps: ["Help me pick a laptop"] },
  accessories: { text: "The **Link 6 USB-C Hub** is a good starting point if you use an external display. Pair it with the **Pointer S** for a small, portable desk kit.", products: ["aero-dock", "form-pointer"], compare: false, followUps: ["Help me pick a laptop"] },
  fallback: { text: "This demo has shopping examples for laptops, audio, and desk accessories. Which of those would you like to explore?", products: [], compare: false, followUps: assistantPrompts },
};
