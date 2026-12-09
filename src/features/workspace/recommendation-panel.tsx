"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money, percent } from "@/lib/utils";
import { predictionService, recommendationService } from "@/services/discovery";
import type { Prediction, Product, RecommendationKind } from "@/types/market";

const kinds: { id: RecommendationKind; label: string }[] = [
  { id: "personalized", label: "Personalized" }, { id: "collaborative", label: "Collaborative filtering" },
  { id: "content", label: "Content-based" }, { id: "hybrid", label: "Hybrid" },
  { id: "trending", label: "Trending" }, { id: "bundle", label: "Frequently bought together" },
  { id: "also-viewed", label: "Customers also viewed" }, { id: "history", label: "Browsing history" },
];
export function RecommendationPanel({ catalog }: { catalog: Product[] }) {
  const [kind, setKind] = useState<RecommendationKind>("personalized");
  const [productId, setProductId] = useState(catalog[0]?.id ?? "");
  const [result, setResult] = useState<{ items: Product[]; prediction: Prediction; label: string; product: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  async function run() {
    setPending(true);
    setError(false);
    try {
      const [recommendations, prediction] = await Promise.all([recommendationService.get({ kind, productId }), predictionService.get(productId)]);
      setResult({ items: recommendations.items, prediction, label: kinds.find((item) => item.id === kind)?.label ?? kind, product: catalog.find((item) => item.id === productId)?.name ?? productId });
    } catch { setError(true); } finally { setPending(false); }
  }
  return <section className="panel padded dashboard-section">
    <h2>Recommendation and prediction explorer</h2><p className="muted text-sm">Preview recommendation fixtures and purchase and trend predictions for a product.</p>
    <form className="workspace-form mt-4" onSubmit={(event) => { event.preventDefault(); void run(); }}>
      <label>Recommendation method<select className="field" value={kind} onChange={(event) => setKind(event.target.value as RecommendationKind)}>{kinds.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label>Anchor product<select className="field" value={productId} onChange={(event) => setProductId(event.target.value)}>{catalog.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <Button type="submit" variant="accent" disabled={pending || !productId}><FlaskConical size={17} />{pending ? "Loading…" : "Preview results"}</Button>
    </form>
    {error && <p className="error-text mt-3" role="alert">The mock results could not be loaded. Try again.</p>}
    {result && <div className="explorer-result" aria-live="polite">
      <p><strong>{result.label}</strong> · {result.product}</p>
      <dl className="search-intent">
        <div><dt>Purchase probability</dt><dd>{percent(result.prediction.purchaseProbability)}</dd></div>
        <div><dt>Trending probability</dt><dd>{percent(result.prediction.trendProbability)}</dd></div>
        <div><dt>Confidence</dt><dd>{percent(result.prediction.confidence)}</dd></div>
        <div><dt>Customer segment</dt><dd>{result.prediction.segment}</dd></div>
      </dl>
      <ul className="explorer-items">{result.items.map((item, index) => <li key={item.id}><Link href={"/products/" + item.id + "/"}><span className="muted">{index + 1}</span><span className="reference-image"><Image src={item.image} alt="" fill sizes="45px" /></span><strong>{item.name}</strong><span>{money(item.price)}</span><ArrowUpRight size={15} /></Link></li>)}</ul>
    </div>}
  </section>;
}
