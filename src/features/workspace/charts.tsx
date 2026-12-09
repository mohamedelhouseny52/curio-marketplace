"use client";

import { useId } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ModelMetrics } from "@/types/engineering";
import { percent } from "@/lib/utils";

const blue = "#3154e7";
const amber = "#a86714";
const axis = { fontSize: 11, fill: "#575960" };
const tooltip = { borderRadius: 10, border: "1px solid #dedfe4", fontSize: 13 };
export function LossChart({ data }: { data: ModelMetrics["loss"] }) {
  const label = useId();
  return <section className="panel padded chart-panel" aria-labelledby={label}>
    <h2 id={label}>Training and validation loss</h2><p className="muted text-sm">Loss by epoch</p>
    <div className="chart-large"><ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1} initialDimension={{ width: 600, height: 255 }}>
      <LineChart data={data} margin={{ top: 12, right: 14, left: 0, bottom: 2 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 4" stroke="#e5e5eb" vertical={false} /><XAxis dataKey="epoch" tick={axis} axisLine={false} tickLine={false} />
        <YAxis width={38} tick={axis} axisLine={false} tickLine={false} domain={[0, 1]} /><Tooltip contentStyle={tooltip} labelFormatter={(epoch) => "Epoch " + epoch} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" name="Training" dataKey="train" stroke={blue} strokeWidth={2.5} dot={false} isAnimationActive={false} />
        <Line type="monotone" name="Validation" dataKey="validation" stroke={amber} strokeDasharray="5 3" strokeWidth={2.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer></div>
    <details className="chart-data"><summary>View loss values</summary><div className="table-scroll"><table><thead><tr><th>Epoch</th><th>Training</th><th>Validation</th></tr></thead><tbody>{data.map((point) => <tr key={point.epoch}><td>{point.epoch}</td><td>{point.train.toFixed(2)}</td><td>{point.validation.toFixed(2)}</td></tr>)}</tbody></table></div></details>
  </section>;
}
export function HorizontalBars({ title, description, data, unit }: { title: string; description: string; data: { name: string; value: number }[]; unit: "fraction" | "percent" | "count" }) {
  const label = useId();
  const format = (value: number) => unit === "fraction" ? percent(value) : unit === "percent" ? value + "%" : value.toLocaleString();
  return <section className="panel padded chart-panel" aria-labelledby={label}>
    <h2 id={label}>{title}</h2><p className="muted text-sm">{description}</p>
    <div className="chart-medium"><ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1} initialDimension={{ width: 420, height: 208 }}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 4" stroke="#e5e5eb" horizontal={false} />
        <XAxis type="number" tick={axis} tickFormatter={format} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={116} tick={axis} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value) => format(Number(value))} contentStyle={tooltip} />
        <Bar dataKey="value" name={title} fill={blue} barSize={15} radius={[0, 4, 4, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer></div>
    <details className="chart-data"><summary>View values</summary><ul className="chart-values">{data.map((item) => <li className="between" key={item.name}><span>{item.name}</span><strong>{format(item.value)}</strong></li>)}</ul></details>
  </section>;
}
