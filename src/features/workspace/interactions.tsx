"use client";

import Link from "next/link";
import { useState } from "react";
import { Activity, ArrowUpRight, Clock3, Database, ScanEye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogRoot, DialogTrigger } from "@/components/ui/dialog";
import { useInteractions } from "@/hooks/use-interactions";
import { interactionService } from "@/services/interactions";
import { money, number } from "@/lib/utils";
import { HorizontalBars } from "./charts";
import { MetricTile, WorkspaceHeading } from "./common";
import type { EventType, Product } from "@/types/market";

const names: Record<EventType, string> = {
  product_impression: "Product impression", product_click: "Product click", search_query: "Search query",
  product_view: "Product view", add_to_cart: "Add to cart", remove_from_cart: "Remove from cart",
  wishlist_add: "Wishlist add", wishlist_remove: "Wishlist remove", purchase: "Purchase",
  recommendation_click: "Recommendation click", product_view_duration: "Product view duration",
};
export function Interactions({ catalog, analytics }: { catalog: Product[]; analytics: { name: string; value: number }[] }) {
  const events = useInteractions();
  const [filter, setFilter] = useState<"all" | EventType>("all");
  const [take, setTake] = useState(20);
  const filtered = filter === "all" ? events : events.filter((item) => item.type === filter);
  return <>
    <WorkspaceHeading title="Customer interactions" description="Inspect events captured by the mock handler in this browser tab.">
      <Button asChild variant="outline"><Link href="/shop/">Browse storefront <ArrowUpRight size={16} /></Link></Button>
    </WorkspaceHeading>
    <div className="metric-grid interaction-metrics">
      <MetricTile title="Session events" value={number(events.length)} detail="Most recent 250 events" icon={<Activity size={18} />} />
      <MetricTile title="Event types" value={number(Object.keys(names).length)} detail="Storefront tracking coverage" icon={<ScanEye size={18} />} />
      <MetricTile title="Destination" value="Local" detail="Mock interaction adapter" icon={<Database size={18} />} />
    </div>
    <div className="dashboard-section"><HorizontalBars title="Event mix" description="Illustrative interaction counts from the dataset fixture" data={analytics} unit="count" /></div>
    <section className="panel padded dashboard-section">
      <div className="between gap-3 wrap"><div><h2>Browser event log</h2><p className="muted text-sm">Newest events first</p></div>
        <div className="flex flex-wrap gap-2"><select className="field" aria-label="Filter event type" value={filter} onChange={(event) => { setFilter(event.target.value as typeof filter); setTake(20); }}>
          <option value="all">All events</option>{Object.entries(names).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <DialogRoot><DialogTrigger asChild><Button variant="outline" disabled={!events.length}>Clear log</Button></DialogTrigger><DialogContent title="Clear browser event log?" description="This removes all tracked events from the current tab.">
          <div className="flex justify-end gap-2"><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><DialogClose asChild><Button onClick={() => interactionService.clear()}>Clear events</Button></DialogClose></div>
        </DialogContent></DialogRoot></div>
      </div>
      {filtered.length ? <div className="table-scroll mt-3"><table>
        <thead><tr><th>Event</th><th>Product or query</th><th>Details</th><th>Time (Cairo)</th></tr></thead>
        <tbody>{filtered.slice(0, take).map((item) => <tr key={item.id}>
          <td>{names[item.type]}</td><td>{item.query ?? (item.productId ? catalog.find((product) => product.id === item.productId)?.name ?? item.productId : item.orderId ?? "—")}</td>
          <td>{[item.source, item.quantity && "×" + item.quantity, item.durationMs !== undefined && (item.durationMs / 1000).toFixed(1) + " s", item.value !== undefined && money(item.value)].filter(Boolean).join(" · ") || "—"}</td>
          <td className="whitespace-nowrap">{new Intl.DateTimeFormat("en-GB", { timeStyle: "medium", timeZone: "Africa/Cairo" }).format(new Date(item.timestamp))}</td>
        </tr>)}</tbody>
      </table></div> : <div className="empty-state compact"><Clock3 size={24} /><h3>{events.length ? "No events of this type" : "No events captured yet"}</h3><p className="muted">Open a product, search the catalog, or add an item to your bag.</p></div>}
      {filtered.length > take && <Button variant="outline" className="mt-4" onClick={() => setTake((value) => value + 20)}>Show more events</Button>}
    </section>
  </>;
}
