# Frontend architecture

## Design system and implementation plan

The storefront uses warm off-white surfaces, near-black type, cobalt actions, lightly rounded cards, and studio photography. The engineering workspace uses a quieter blue-gray canvas, a dedicated left navigation rail on desktop, and labelled fixture indicators. Geist Variable is served locally. Semantic tokens, spacing, motion, and reduced-motion behavior live in `src/styles/globals.css`. The route styles share those tokens.

Implementation proceeds through five layers.

1. Route shells, theme tokens, and shared controls.
2. Typed fixtures and service adapters.
3. Storefront, browsing state, bag, purchase history, and interaction events.
4. Assistant streaming and product references.
5. Engineering comparisons, charts, pipeline inspection, and the event log.

## Source layout

| Location | Responsibility |
| --- | --- |
| `src/app` | App Router route composition, metadata, export parameters, and loading boundaries. |
| `src/layouts` | Storefront header, search and footer, and the engineering navigation shell. |
| `src/components/ui` | Shadcn-compatible Button, Tabs and Dialog primitives built on Radix. |
| `src/components/site` | Shared product cards, sections, branding, search bar, and fallback states. |
| `src/features/market` | Catalog, details, recommendations, commerce state, checkout, and customer profile. |
| `src/features/assistant` | Conversation UI, stream lifecycle and product comparisons. |
| `src/features/workspace` | Evaluation UI, Recharts panels, lab controls, pipeline inspector, and event review. |
| `src/services` | Catalog, user, discovery, conversation, engineering, and interaction adapters. |
| `src/types` | Market and engineering data contracts. |
| `src/mocks` | Catalog, search, conversation, recommendations, metrics, and lab fixtures. |
| `src/hooks` | Browser-local state hydration and event log subscription. |
| `src/lib` and `src/styles` | Formatting, UI class utilities, and visual styles. |
| `public/images` | Generated hero and product artwork. |

Static route components ask service adapters for initial data during export. Client-side features use controllers and the same adapter boundary for interactions. The storefront route group owns a shared commerce provider. The engineering layout reads its own evaluation state and the interaction adapter's external store. Search and profile routes read query parameters inside a Suspense boundary, so they can ship as static shells and still support deep links.

```mermaid
flowchart LR
  Routes --> Layouts
  Routes --> Features
  Features --> Components
  Features --> Services
  Services --> Fixtures
  Features --> LocalState["Browser-local state"]
  Services --> Contracts["TypeScript contracts"]
```

The site builds with `output: "export"`. Each product in the mock catalog gets a path under `/products/[id]/`. Reports and seeded experiments are fixtures. The event adapter accepts raw records from viewport visibility, clicks, search and commerce flows. The interaction workspace reads this same session-local buffer. The larger event-mix chart is a separate dataset fixture.

## Image provenance

Original images were generated with the built-in ImageGen tool. Three prompts generated the production assets.

- Wide editorial product photo of a floating unbranded silver laptop with a blue-lavender screen, warm beige studio backdrop, and soft shadow.
- Twelve isolated fictional electronics studio photos on a uniform background, arranged on a 4×3 sheet for consistent product framing.
- A sculptural glossy cobalt four-point sparkle on a seamless light-periwinkle backdrop.

The team can replace each WebP file with a product photograph returned by the future catalog service. Product detail galleries currently show a main image and a closer crop for most products. AeroBook 14 has a separate editorial image.
