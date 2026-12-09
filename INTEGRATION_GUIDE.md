# FastAPI integration guide

## Replace one adapter at a time

1. Use [the proposed contracts](API_CONTRACTS.md) to agree on request, response, and error shapes. Keep component-facing types stable or map backend fields to them at the adapter boundary.
2. Add your FastAPI base URL in the environment used by the browser build. Treat any public environment variable as visible to the browser. Host configuration and credentials belong on your side of the API.
3. Replace fixture calls in `src/services/` incrementally. Keep `src/mocks/` available for offline development and reproducible UI examples.
4. Add runtime validation for remote payloads, request cancellation, and meaningful errors before making the live implementation the default.
5. Use response metadata to reflect actual adapter status and whether a result is simulated. The current workspace heading assumes fixtures throughout.

## Connect each surface

| Surface | Start with |
| --- | --- |
| Catalog and profile | `src/services/catalog.ts`. For a paginated remote catalog, move filter and sort state into list requests and consume the returned total. |
| Recommendations, predictions, search and assistant | `src/services/discovery.ts`. Preserve explicit result order, optional scores, Markdown, and stable product references. Forward AbortSignal into the conversation transport. |
| Dataset, dashboards and laboratory | `src/services/engineering.ts`. Replace fixture initialization and route parameters with your service configuration and map evaluation history into `Experiment`. |
| Browser events | `src/services/interactions.ts`. Keep event metadata and IDs stable, and replace the mock capture sink with your ingestion transport. The session buffer can remain a development aid. |
| Shopping state | `src/features/market/commerce.tsx`. Replace demo checkout with your future order flow. Let the order service validate prices, availability, and totals. |

## Static hosting considerations

The build normalizes Windows RSC segment filenames so static Next.js links can find their prefetch payloads. Deploy the entire `out/` directory, including its `__next.*.txt` files. [Next.js Windows export issue](https://github.com/vercel/next.js/issues/85374).

Runtime requests for search, conversations, and engineering interactions can go directly to FastAPI from the exported frontend. Configure CORS for the intended frontend origins. Use explicit authentication handling when you implement accounts.

Today the build renders seeded catalog IDs into static product paths and supplies initial catalog data as route props. To add products without rebuilding, move the product fetch to a client-rendered static entry point with an ID in the URL, or switch to a Next.js deployment that can resolve dynamic routes at runtime. If you fetch at build time, the builder needs access to the catalog API and changes appear after a rebuild.

Validate a live integration by repeating the example search, examining the eight-stage trace, opening associated products, shipping a test event to your ingestion destination, and streaming an assistant reply through completion, cancellation, and failure.
