"use client";

import { useState } from "react";
import { ArrowRight, FlaskConical, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/tabs";
import { initialLabRequest, labService } from "@/services/engineering";
import { ExperimentTable, useExperimentHistory, WorkspaceHeading } from "./common";
import type { Experiment, LabRequest, LabResult, PipelineStage } from "@/types/engineering";


function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return <div className="min-w-0"><h3>{label}</h3><pre tabIndex={0} aria-label={label}>{JSON.stringify(value, null, 2)}</pre></div>;
}
function Inspector({ stages, stageIndex, onSelect }: { stages: PipelineStage[]; stageIndex: number; onSelect: (value: number) => void }) {
  const stage = stages[stageIndex];
  return <section className="panel padded dashboard-section pipeline">
    <div className="section-heading"><div><h2>Pipeline inspector</h2><p className="muted text-sm">Select a stage to inspect its inputs and outputs.</p></div></div>
    <TabsRoot value={String(stageIndex)} onValueChange={(value) => onSelect(Number(value))}>
      <TabsList aria-label="Pipeline stages" className="pipeline-tabs">{stages.map((item, i) => <TabsTrigger key={item.name} value={String(i)}><span className="stage-index">{i + 1}</span>{item.name}{i < stages.length - 1 && <ArrowRight size={14} aria-hidden />}</TabsTrigger>)}</TabsList>
      <TabsContent value={String(stageIndex)}>
        <div className="between gap-2"><h3>{stage.name}</h3><span className="pill pill-blue">{stage.latencyMs === null ? "Skipped" : stage.latencyMs + " ms"}</span></div>
        <dl className="stage-metrics">{Object.entries(stage.metrics).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <div className="pipeline-json"><JsonBlock label="Input" value={stage.input} /><JsonBlock label="Output" value={stage.output} /></div>
      </TabsContent>
    </TabsRoot>
  </section>;
}
function RunComparison({ runs }: { runs: { config: LabRequest; result: LabResult }[] }) {
  return <section className="panel padded dashboard-section">
    <h2>Compare runs</h2><p className="muted text-sm">Run a second configuration to compare its fixture output with the previous run.</p>
    <div className="run-comparison mt-4">{runs.map(({config, result}) => {
      const generation = result.stages.find((item) => item.name === "Generation");
      return <article key={result.experiment.id}>
        <strong>{config.method} · {config.model}</strong><p className="muted text-sm">{config.embedding}</p>
        <JsonBlock label="Prompt" value={config.prompt} /><JsonBlock label="Generation fixture" value={generation?.output} />
      </article>;
    })}</div>
  </section>;
}
export function Lab({ kind, experiments, example }: { kind: "NLP" | "GenAI"; experiments: Experiment[]; example: LabResult }) {
  const [draft, setDraft] = useState<LabRequest>(initialLabRequest);
  const [runs, setRuns] = useState<{ config: LabRequest; result: LabResult }[]>([{ config: initialLabRequest, result: example }]);
  const [stage, setStage] = useState(kind === "GenAI" ? 6 : 0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { history, add } = useExperimentHistory(experiments);
  const result = runs[0].result;
  const gen = kind === "GenAI";
  async function run() {
    const config = { ...draft, query: draft.query.trim() };
    if (!config.query) return;
    setPending(true);
    setError("");
    try {
      const response = await labService.run(config, kind);
      setRuns((previous) => [{ config, result: response }, previous[0]]);
      setStage(gen ? 6 : 0);
      add(response.experiment);
    } catch { setError("The simulation could not finish. Try running it again."); }
    finally { setPending(false); }
  }
  return <>
    <WorkspaceHeading title={gen ? "Generative AI playground" : "Search lab"} description={gen ? "Compare prompt, model, and embedding configurations against fixed response fixtures." : "Inspect query interpretation and compare retrieval and ranking fixtures."} />
    <form className="panel padded lab-form" onSubmit={(event) => { event.preventDefault(); void run(); }}>
      <h2>{gen ? "Playground configuration" : "Search configuration"}</h2>
      <label className="lab-query">User query<textarea className="field" rows={2} required maxLength={500} value={draft.query} onChange={(event) => setDraft({ ...draft, query: event.target.value })} /></label>
      <div className="workspace-form">
        <label>Search method<select className="field" value={draft.method} onChange={(event) => setDraft({ ...draft, method: event.target.value })}>{labService.methods.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Embedding model<select className="field" value={draft.embedding} onChange={(event) => setDraft({ ...draft, embedding: event.target.value })}>{labService.embeddingModels.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Language or ranking model<select className="field" value={draft.model} onChange={(event) => setDraft({ ...draft, model: event.target.value })}>{labService.languageModels.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label>Prompt<textarea className="field" rows={3} required maxLength={1500} value={draft.prompt} onChange={(event) => setDraft({ ...draft, prompt: event.target.value })} /></label>
      <Button type="submit" variant="accent" disabled={pending || !draft.query.trim() || !draft.prompt.trim()}><Play size={16} />{pending ? "Running simulation…" : "Run simulation"}</Button>
      {pending && <p role="status" className="muted text-sm">Loading pipeline fixtures…</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </form>
    <Inspector stages={result.stages} stageIndex={stage} onSelect={setStage} />
    {gen ? <RunComparison runs={runs} /> : <section className="panel padded dashboard-section">
      <h2>Search evaluation</h2><p className="muted text-sm">Fixed relevance and latency metrics for each method.</p>
      <div className="table-scroll mt-3"><table><thead><tr><th>Method</th><th>NDCG@10</th><th>MRR</th><th>Latency</th></tr></thead><tbody>
        {result.evaluation.map((item) => <tr key={item.method} className={result.method === item.method ? "selected-row" : ""}><td>{item.method}{result.method === item.method && <span className="pill pill-blue ml-2"><FlaskConical size={12} /> Active run</span>}</td><td>{item.ndcg.toFixed(2)}</td><td>{item.mrr.toFixed(2)}</td><td>{item.latencyMs} ms</td></tr>)}
      </tbody></table></div>
    </section>}
    <ExperimentTable history={history} kind={kind} />
  </>;
}
