"use client";

import { useState } from "react";
import { Activity, ChartNoAxesCombined, Clock3, Crosshair, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { experimentService } from "@/services/engineering";
import { percent } from "@/lib/utils";
import { HorizontalBars, LossChart } from "./charts";
import { ExperimentTable, MetricTile, useExperimentHistory, WorkspaceHeading } from "./common";
import { RecommendationPanel } from "./recommendation-panel";
import type { Experiment, MetricReport, Split } from "@/types/engineering";
import type { Product } from "@/types/market";

export function MachineLearning({ report, experiments, catalog }: { report: MetricReport; experiments: Experiment[]; catalog: Product[] }) {
  const [selected, setSelected] = useState("xgboost");
  const [split, setSplit] = useState<Split>("Test");
  const [k, setK] = useState(10);
  const [recorded, setRecorded] = useState("");
  const { history, add } = useExperimentHistory(experiments);
  const model = report.models.find((item) => item.id === selected) ?? report.models[0];
  const score = model.splits[split];
  function record() {
    const run = experimentService.create({ name: split + " evaluation", kind: "ML", model: model.name, result: "ROC-AUC " + score.auc.toFixed(2) });
    add(run);
    setRecorded("Recorded " + run.id);
  }
  return <>
    <WorkspaceHeading title="Machine learning" description="Compare model evaluation, recommendation quality, and inference performance.">
      <Button variant="accent" onClick={record}><Plus size={17} /> Record simulation</Button>
    </WorkspaceHeading>
    <p className="sr-only" role="status">{recorded}</p>
    <div className="panel padded workspace-form workspace-controls">
      <label>Model<select className="field" value={selected} onChange={(event) => setSelected(event.target.value)}>{report.models.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
      <label>Dataset split<select className="field" value={split} onChange={(event) => setSplit(event.target.value as Split)}>{["Train", "Validation", "Test"].map((item) => <option key={item}>{item}</option>)}</select></label>
    </div>
    <div className="metric-grid dashboard-section">
      <MetricTile title={split + " F1-score"} value={percent(score.f1)} icon={<Activity size={18} />} />
      <MetricTile title={split + " ROC-AUC"} value={score.auc.toFixed(2)} icon={<ChartNoAxesCombined size={18} />} />
      <MetricTile title="Prediction confidence" value={percent(model.confidence)} icon={<Crosshair size={18} />} />
      <MetricTile title="Inference latency" value={model.latencyMs + " ms"} icon={<Clock3 size={18} />} />
    </div>
    <div className="workspace-columns dashboard-section">
      <LossChart data={model.loss} />
      <section className="panel padded"><h2>Confusion matrix</h2><p className="muted text-sm">Test split · purchase propensity</p>
        <div className="table-scroll mt-4 confusion"><table><thead><tr><th>Actual / predicted</th><th>No purchase</th><th>Purchase</th></tr></thead>
          <tbody>{model.confusion.map((row, i) => <tr key={i}><th scope="row">{i === 0 ? "No purchase" : "Purchase"}</th>{row.map((value, j) => <td className={i === j ? "correct" : ""} key={j}>{value}</td>)}</tr>)}</tbody></table></div>
      </section>
    </div>
    <section className="panel padded dashboard-section">
      <h2>Model comparison</h2><p className="muted text-sm">{split} split results</p>
      <div className="table-scroll mt-3"><table><thead><tr><th>Model</th><th>Precision</th><th>Recall</th><th>F1-score</th><th>ROC-AUC</th><th>Latency</th></tr></thead><tbody>
        {report.models.map((item) => { const metrics = item.splits[split]; return <tr key={item.id} className={item.id === model.id ? "selected-row" : ""}><td><button className="text-link" onClick={() => setSelected(item.id)}>{item.name}</button><small className="muted block">{item.family}</small></td><td>{percent(metrics.precision)}</td><td>{percent(metrics.recall)}</td><td>{percent(metrics.f1)}</td><td>{metrics.auc.toFixed(2)}</td><td>{item.latencyMs} ms</td></tr>; })}
      </tbody></table></div>
    </section>
    <section className="panel padded dashboard-section">
      <div className="between gap-3"><div><h2>Recommendation evaluation</h2><p className="muted text-sm">Test split · top-K ranking quality</p></div>
        <label className="flex items-center gap-2">K <select className="field" aria-label="Number of recommended results" value={k} onChange={(event) => setK(Number(event.target.value))}>{model.atK.map((row) => <option key={row.k}>{row.k}</option>)}</select></label>
      </div>
      <div className="table-scroll mt-3"><table><thead><tr><th>Model</th><th>Precision@{k}</th><th>Recall@{k}</th><th>NDCG@{k}</th></tr></thead><tbody>
        {report.models.map((item) => { const metrics = item.atK.find((entry) => entry.k === k) ?? item.atK[0]; return <tr key={item.id}><td>{item.name}</td><td>{percent(metrics.precisionAtK)}</td><td>{percent(metrics.recallAtK)}</td><td>{metrics.ndcgAtK.toFixed(2)}</td></tr>; })}
      </tbody></table></div>
    </section>
    <div className="workspace-columns equal dashboard-section">
      <HorizontalBars title="Feature importance" description={model.name + " · reported feature weights"} data={model.importance.map((item) => ({ name: item.feature, value: item.value }))} unit="fraction" />
      <HorizontalBars title="Customer segments" description="Share of fixture customers" data={report.segments} unit="percent" />
    </div>
    <RecommendationPanel catalog={catalog} />
    <ExperimentTable history={history} kind="ML" />
  </>;
}
