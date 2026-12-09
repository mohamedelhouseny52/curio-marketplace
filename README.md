# Curio

Curio is a frontend learning environment for an Egyptian electronics marketplace. It pairs a customer storefront with an AI engineering workspace for testing the interface contracts you will implement later.

## Run locally

With Node.js 20.9 or newer, install the dependencies and start the development server.

```powershell
npm ci
npm run dev
```

Open [Curio](http://localhost:3000). Run `npm run check` for TypeScript and ESLint. Use `npm run build` to generate a static site in `out/`, and `npm run preview` to serve that export locally.

## Explore

| Route | What you can try |
| --- | --- |
| `/` | Featured offers, categories, trending items, and recommendations. Viewing products unlocks the history sections. |
| `/shop/` | Category, brand, price and rating filters, grid and list views, sorting, and pagination. |
| `/search/` | Try “I need a laptop for AI engineering under 40,000 EGP with good battery life.” Open **Search details** for the simulated trace. Ordinary queries can match literal catalog text. |
| `/products/aero-14/` | Image gallery, specifications, reviews, wishlist, quantity, and bundles. |
| `/cart/` and `/profile/` | Demo checkout, purchase history, saved products, browsing history, and preferences. |
| `/assistant/` | Scripted Markdown replies, comparison cards, saved chats, streaming, stop, and a one-shot error control. |
| `/workspace/` | Dataset, model performance, experiment history, and integration status. |
| `/workspace/ml/` | Compare models, dataset splits, top-K metrics, and recommendation and prediction fixtures. |
| `/workspace/search/` | Test search configurations and inspect the eight-stage simulated trace. |
| `/workspace/generative/` | Inspect two prompt or model configurations and their generation fixtures side by side. |
| `/workspace/interactions/` | View the simulated dataset event mix and filter the live local browser event log. |

The storefront uses a fictional customer, products, prices, and orders. Local storage retains shopping state, chats, and experiments on the current browser origin. Session storage retains the latest 250 interaction events within the current browser tab, including across reloads.

## Technical notes

Next.js App Router, React, TypeScript, Tailwind CSS, Shadcn-style Radix primitives, Lucide, Recharts, and React Markdown. Generated product photography is stored in [public/images](public/images/) as WebP. See [architecture](ARCHITECTURE.md), [API contracts](API_CONTRACTS.md), [integration guide](INTEGRATION_GUIDE.md), and [AI implementation backlog](AI_TODO.md).
