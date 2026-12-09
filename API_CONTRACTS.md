# Proposed API contracts

These are proposed HTTP mappings for the TypeScript adapters in `src/services`. The types in `src/types/market.ts` and `src/types/engineering.ts` describe the frontend payloads. Routes below are integration targets.

Use JSON request and response bodies unless otherwise specified. Product and order amounts are integer EGP in the fixture. Rates and probabilities are 0–1 fractions. Latency and duration are milliseconds, rank positions start at 1, and timestamps are ISO 8601. Keep stable IDs across responses, product links, and event records.

## Marketplace

| Frontend operation | Proposed HTTP request | Request and response |
| --- | --- | --- |
| `productService.list` | `GET /v1/products` | Optional category, brand, minPrice, maxPrice, minimumRating, sort, page, and limit. Return `{items: Product[], total: number, page: number, limit: number}`. The mock receives the full 12-product catalog and applies filters locally. |
| `productService.get` | `GET /v1/products/{id}` | Return a `Product` or a 404 for an unknown ID. |
| `productService.getMany` | `POST /v1/products/lookup` | Send `{ids: string[]}`. Return resolved products in input order, omitting missing IDs. |
| `productService.categories` | `GET /v1/categories` | Return `Category[]`. |
| `productService.reviews` | `GET /v1/products/{id}/reviews` | Return `Review[]` with stable IDs, authors, ratings, titles, text, and dates. |
| `userService.get` | `GET /v1/me` | Return a `User` with profile information, preferences, and recent orders. |
| `userService.updatePreferences` | `PUT /v1/users/{id}/preferences` | Send `Preferences` with category IDs and digest preference. Return the saved preferences. |
| `interactionService.capture` | `POST /v1/interactions` | Send `InteractionEvent` or a bounded array with a stable ID, timestamp, event type, and relevant product, query, quantity, source, duration or order fields. Suggested response is an accepted count and rejected IDs. |
| `recommendationService.get` | `POST /v1/recommendations` | Send `RecommendationRequest` with strategy, optional user/product, viewed IDs, preferred categories and limit. Return `RecommendationResult` with ordered products and `simulated`. |
| `predictionService.get` | `GET /v1/predictions/products/{id}` | Return `Prediction` with purchase and trending probabilities, confidence, segment and `simulated`. |
| `searchService.search` | `POST /v1/search` | Send `{query: string}`. Return a `SearchResponse` with intent, retrieved hits, final ordered products, recommendations and `simulated`. |

Product includes ID, name, brand, category, price, optional original price, rating, review count, images, summary, and named specifications. Product lookup and link IDs must match result references. Missing similarity and re-ranking scores use `null`; a missing budget also uses `null`.

An interaction example:

```json
{
  "id": "evt-908",
  "timestamp": "2026-12-09T10:30:00Z",
  "type": "product_view_duration",
  "productId": "aero-14",
  "durationMs": 6841
}
```

The demo checkout records a client-side order. A future checkout contract should send product IDs plus quantities, obtain authoritative prices and delivery from your order service, and return an order ID and final total. Capture the purchase event after success.

## Conversation streaming

`conversationService.stream({conversationId, messages, signal})` exposes an async iterator. A proposed `POST /v1/conversations/{id}/messages` request has a body of `{messages: Message[]}` and streams framed JSON using SSE or NDJSON. Adapt the transport to these two events:

```typescript
type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; message: Message };
```

The final message carries canonical Markdown, product IDs, suggested follow-up prompts, and an optional comparison flag. The UI uses an AbortSignal for cancellation. Surface malformed frames, a missing final message, and non-success HTTP statuses as stream errors. The mock-only `simulateError` field is a UI test control.

## Engineering

| Frontend operation | Proposed HTTP request | Request and response |
| --- | --- | --- |
| `metricsService.get` | `GET /v1/engineering/metrics` | Return a `MetricReport` with dataset coverage, model results, feature importance, confidence, latency, segments, and integration status. |
| `metricsService.interactionOverview` | `GET /v1/engineering/interactions/overview` | Return labelled counts as `{name: string, value: number}[]` for the dataset period. |
| `experimentService.list` | `GET /v1/engineering/experiments` | Return `Experiment[]`, optionally filtered by kind or study. |
| `experimentService.create` | `POST /v1/engineering/experiments` | Send name, experiment kind, model, and configuration. Return an experiment/run ID and evaluation summary when available. The mock returns a completed fixture record synchronously. |
| `labService.run` | `POST /v1/engineering/lab/runs` | Send `LabRequest` with query, method, embedding, model and prompt plus kind. Return `LabResult` with ordered stages, evaluation, experiment metadata, and `simulated`. |

A stage has `name`, JSON-compatible `input` and `output`, nullable `latencyMs`, and named metrics. Large outputs should use a bounded preview. Model payloads include train/validation/test scores, top-K metrics, epoch losses, a test confusion matrix, feature weights, confidence, and latency.

Use a consistent error envelope such as `{code: string, message: string, requestId?: string}`. Keep mock and live environments distinguishable and use `simulated: false` only for measured results.
