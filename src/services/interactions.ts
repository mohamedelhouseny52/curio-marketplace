import type { InteractionEvent, TrackingInput } from "@/types/market";

const storageKey = "curio.interactions.v1";
const empty: InteractionEvent[] = [];
let events = empty;
let hydrated = false;
const subscribers = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(saved)) events = saved.slice(0, 250);
  } catch { /* Storage may be unavailable in private windows. */ }
}
function publish(next: InteractionEvent[]) {
  events = next;
  try { sessionStorage.setItem(storageKey, JSON.stringify(events)); } catch { /* Continue in memory. */ }
  subscribers.forEach((listener) => listener());
}
export const interactionService = {
  capture(input: TrackingInput): void {
    if (typeof window === "undefined") return;
    hydrate();
    publish([{ ...input, id: crypto.randomUUID(), timestamp: new Date().toISOString() }, ...events].slice(0, 250));
  },
  read: () => { hydrate(); return events; },
  serverSnapshot: () => empty,
  subscribe(listener: () => void) {
    subscribers.add(listener);
    return () => { subscribers.delete(listener); };
  },
  clear() { hydrate(); publish(empty); },
};
