# AI implementation backlog

## Data and event pipeline

- Decide how to associate anonymous browsing and authenticated customers with event IDs.
- Build ingestion, deduplication, storage, aggregation, and feature engineering.
- Define product and customer datasets, label windows, data splits, and leakage checks.
- Expose dataset coverage and versioned experiment metadata to the engineering workspace.

## Recommendation and prediction

- Build popularity and trending baselines, collaborative filtering, content retrieval, and a hybrid recommender.
- Generate similar products, co-viewed products, and frequently bought together sets.
- Train and compare Logistic Regression, Random Forest, XGBoost, collaborative filtering, and neural recommenders.
- Implement purchase probability, calibration, customer segmentation, and trending forecasts.
- Report classification, top-K ranking, loss, confusion matrices, confidence, feature importance, and latency using consistent dataset splits.

## Search and language models

- Implement intent extraction, including category, budget, and other product requirements.
- Build keyword, BM25, embedding similarity, and hybrid retrieval. Evaluate embeddings on representative queries.
- Add rankers and cross-encoder re-ranking. Emit stable candidate IDs and position changes between stages.
- Compare fine-tuned and base language models, prompts, and RAG configurations.
- Expose stage inputs, outputs, latency, and evaluation metrics using bounded debug payloads.

## Shopping assistant

- Implement conversation state, streamed responses, cancellation, and grounded product references.
- Design comparison and follow-up generation using catalog data.
- Evaluate factuality, relevance, citation validity, latency, and recovery from upstream failures.
