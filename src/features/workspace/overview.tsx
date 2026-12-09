"use client";

import Link from "next/link";
import { Activity, ArrowRight, Box, Clock3, Database, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { number, percent } from "@/lib/utils";
import { ExperimentTable, MetricTile, useExperimentHistory, WorkspaceHeading } from "./common";
import { LossChart } from "./charts";
import type { Experiment, MetricReport } from "@/types/engineering";

export function Overview({ report, experiments }: { report: MetricReport; experiments: Experiment[] }) {
  const { history } = useExperimentHistory(experiments);
  const { dataset, models } = report;
  const model = models.find((item) => item.id === "neural") ?? models[0];
  return <>
    <WorkspaceHeading title="Engineering overview" description="Explore dataset coverage, model performance, and experiment history.">
      <Button asChild variant="accent"><Link href="/workspace/search/">Open search lab <ArrowRight size={17} /></Link></Button>
    </WorkspaceHeading>
    <div className="metric-grid">
      <MetricTile title="Experiments" value={number(history.length)} detail="Recorded demo runs" icon={<FlaskConical size={18} />} />
      <MetricTile title="Interactions" value={number(dataset.interactions)} detail={number(dataset.customers) + " sample customers"} icon={<Database size={18} />} />
      <MetricTile title="Best NDCG@10" value={model.splits.Test.ndcgAtK.toFixed(2)} detail={model.name} icon={<Activity size={18} />} />
      <MetricTile title="Fastest inference" value={Math.min(...models.map((item) => item.latencyMs)) + " ms"} detail={models.length + " models compared"} icon={<Clock3 size={18} />} />
    </div>
    <div className="workspace-columns dashboard-section">
      <LossChart data={model.loss} />
      <section className="panel padded"><h2>Dataset overview</h2><p className="muted text-sm">{dataset.name}</p>
        <div className="dataset-products"><Box size={18} /><strong>{number(dataset.products)}</strong> sample products</div>
        <div className="dataset-bar" aria-hidden>{dataset.splits.map((split) => <span className={"dataset-" + split.name.toLowerCase()} key={split.name} style={{ width: percent(split.value / dataset.interactions) }} />)}</div>
        <dl className="dataset-list">{dataset.splits.map((split) => <div key={split.name}><dt><span className={"dataset-" + split.name.toLowerCase()} />{split.name}</dt><dd>{number(split.value)}</dd><dd>{percent(split.value / dataset.interactions)}</dd></div>)}</dl>
      </section>
    </div>
    <ExperimentTable history={history} />
    <section className="panel padded dashboard-section"><h2>API integration status</h2><div className="integration-grid mt-3">{report.integrations.map((item) => <div key={item.name} className="between gap-3"><span>{item.name}</span><span className="pill pill-blue">{item.status}</span></div>)}</div></section>
  </>;
}
