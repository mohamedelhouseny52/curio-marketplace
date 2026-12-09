export type Category = "Laptops" | "Audio" | "Mobile" | "Wearables" | "Accessories";
export interface Product {
  id: string; name: string; brand: string; category: Category; price: number;
  originalPrice?: number; rating: number; reviewCount: number; image: string; detailImage: string;
  summary: string; specifications: Record<string, string>; badge?: string;
}
export interface Review { id: string; author: string; rating: number; title: string; body: string; date: string }
export interface CartLine { productId: string; quantity: number }
export interface Order { id: string; date: string; lines: CartLine[]; total: number }
export interface Preferences { categories: Category[]; digest: boolean }
export interface User { id: string; name: string; email: string; preferences: Preferences; orders: Order[] }
export type EventType = "product_impression" | "product_click" | "search_query" | "product_view" | "add_to_cart" | "remove_from_cart" | "wishlist_add" | "wishlist_remove" | "purchase" | "recommendation_click" | "product_view_duration";
export interface TrackingInput {
  type: EventType; userId?: string; productId?: string; query?: string;
  source?: string; quantity?: number; durationMs?: number; orderId?: string; value?: number;
}
export interface InteractionEvent extends TrackingInput { id: string; timestamp: string }
export type RecommendationKind = "personalized" | "collaborative" | "content" | "hybrid" | "trending" | "bundle" | "also-viewed" | "history";
export interface RecommendationRequest { kind: RecommendationKind; productId?: string; userId?: string; viewedIds?: string[]; preferredCategories?: Category[]; limit?: number }
export interface RecommendationResult { kind: RecommendationKind; items: Product[]; simulated: boolean }
export interface Prediction { productId: string; purchaseProbability: number; trendProbability: number; confidence: number; segment: string; simulated: boolean }
export interface SearchIntent { goal: string; categories: Category[]; budgetEGP: number | null; requirements: string[] }
export interface SearchHit { productId: string; retrievedPosition: number; similarity: number | null; rerankScore: number | null; position: number }
export interface SearchResponse { query: string; intent: SearchIntent; retrieved: SearchHit[]; ranked: Product[]; recommendations: Product[]; simulated: boolean }
export interface Message { id: string; role: "user" | "assistant"; text: string; products?: string[]; followUps?: string[]; compare?: boolean }
export interface Conversation { id: string; title: string; messages: Message[] }
export type StreamEvent = { type: "delta"; text: string } | { type: "done"; message: Message };
