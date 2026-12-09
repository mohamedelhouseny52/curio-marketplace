"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export function SearchBar({ suggestions }: { suggestions: string[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  function submit(value: string) {
    const cleaned = value.trim();
    setQuery(cleaned);
    setOpen(false);
    input.current?.blur();
    router.push(cleaned ? "/search/?q=" + encodeURIComponent(cleaned) : "/shop/");
  }
  return <div className="search-wrap" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={(event) => { if (event.key === "Escape") { setOpen(false); input.current?.blur(); } }}>
    <form className="search-bar" role="search" onSubmit={(event) => { event.preventDefault(); submit(query); }}>
      <button type="submit" aria-label="Search marketplace"><Search size={20} /></button>
      <input ref={input} type="search" aria-label="Search products" placeholder="Search products, brands, or use cases…" value={query}
        aria-controls="search-suggestions" aria-keyshortcuts="Control+k Meta+k"
        onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} />
      {query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><X size={16} /></button> : <kbd aria-hidden>⌘ K</kbd>}
    </form>
    <div id="search-suggestions" className="search-suggestions" hidden={!open}>
      <span className="meta">Try a smart search</span>
      {suggestions.map((item) => <button key={item} type="button" onClick={() => submit(item)}><Search size={15} /><span>{item}</span><ArrowUpRight size={15} /></button>)}
    </div>
  </div>;
}
