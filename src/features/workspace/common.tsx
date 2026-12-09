"use client";

import { FlaskConical } from "lucide-react";
import { useLocalState } from "@/hooks/use-local-state";
import { day } from "@/lib/utils";
import type { Experiment, ExperimentKind } from "@/types/engineering";

export function WorkspaceHeading({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <header className="workspace-heading">
    <div><div className="workspace-title"><h1>{title}</h1><span className="pill pill-amber"><FlaskConical size={14} /> Simulated data</span></div><p className="muted">{description}</p></div>
    {children}
  </header>;
}
export function useExperimentHistory(initial: Experiment[]) {
  const [local, setLocal] = useLocalState<Experiment[]>("curio.experiments.v1", []);
  return { history: [...local, ...initial], add: (experiment: Experiment) => setLocal((previous) => [experiment, ...previous].slice(0, 30)) };
}
export function ExperimentTable({ history, kind }: { history: Experiment[]; kind?: ExperimentKind }) {
  const rows = kind ? history.filter((entry) => entry.kind === kind) : history;
  return <section className="panel padded dashboard-section">
    <h2>Experiment history</h2>
    {!rows.length ? <p className="muted mt-3">Run a simulation to see it here.</p> : <div className="table-scroll mt-3"><table>
      <caption className="sr-only">Simulated experiments</caption>
      <thead><tr><th>Experiment</th><th>Type</th><th>Model or method</th><th>Result</th><th>Date</th></tr></thead>
      <tbody>{rows.slice(0, 12).map((row) => <tr key={row.id}><td><strong>{row.name}</strong><small className="muted block">{row.id}</small></td><td><span className="pill">{row.kind}</span></td><td>{row.model}</td><td>{row.result}</td><td className="whitespace-nowrap">{day(row.date)}</td></tr>)}</tbody>
    </table></div>}
  </section>;
}
export function MetricTile({ title, value, detail, icon }: { title: string; value: string; detail?: string; icon: React.ReactNode }) {
  return <div className="panel metric-tile"><div className="between gap-2"><span>{title}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong>{detail && <span className="muted text-sm">{detail}</span>}</div>;
}
