"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, MessageSquare, Plus, Sparkles, Square } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { useLocalState } from "@/hooks/use-local-state";
import { money } from "@/lib/utils";
import { conversationService } from "@/services/discovery";
import { interactionService } from "@/services/interactions";
import type { Conversation, Message, Product } from "@/types/market";

function References({ message, catalog }: { message: Message; catalog: Product[] }) {
  if (!message.products?.length) return null;
  const items = catalog.filter((item) => message.products?.includes(item.id));
  return <div className="chat-references" aria-label={message.compare ? "Product comparison" : "Referenced products"}>
    {items.map((item) => <Link href={"/products/" + item.id + "/"} key={item.id} onClick={() => interactionService.capture({type:"recommendation_click", productId:item.id, source:"assistant"})}>
      <div className="reference-image"><Image src={item.image} alt="" fill sizes="64px" /></div>
      <div><strong>{item.name}</strong><div>{money(item.price)}</div>{message.compare && <p className="muted">{item.specifications.Battery}</p>}</div><ArrowUpRight size={15} />
    </Link>)}
  </div>;
}

export function Chat({ catalog }: { catalog: Product[] }) {
  const [history, setHistory, ready] = useLocalState<Conversation[]>("curio.conversations.v1", []);
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<{ id: string; text: string } | null>(null);
  const [error, setError] = useState<{ id: string; text: string } | null>(null);
  const [simulateError, setSimulateError] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const current = history.find((entry) => entry.id === active);
  const messages = current?.messages ?? [];
  const lastReply = messages.at(-1)?.role === "assistant" ? messages.at(-1) : null;

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (messages.length || pending) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, pending]);
  async function run(conversation: Conversation, shouldFail: boolean) {
    const signalController = new AbortController();
    controller.current = signalController;
    setError(null);
    setPending({ id: conversation.id, text: "" });
    try {
      for await (const part of conversationService.stream({ conversationId: conversation.id, messages: conversation.messages, signal: signalController.signal, simulateError: shouldFail })) {
        if (part.type === "done") setHistory((previous) => previous.map((item) => item.id === conversation.id ? { ...item, messages: [...item.messages, part.message] } : item));
        else setPending((previous) => previous ? { ...previous, text: previous.text + part.text } : previous);
      }
    } catch (error) {
      setError({ id: conversation.id, text: error instanceof Error ? error.message : "Could not load the demo response." });
    } finally {
      if (controller.current === signalController) { setPending(null); controller.current = null; }
    }
  }
  function send(text: string) {
    const value = text.trim();
    if (!value || controller.current || !ready) return;
    const message: Message = { id: crypto.randomUUID(), role: "user", text: value };
    const conversation = current ? { ...current, messages: [...current.messages, message] } : { id: crypto.randomUUID(), title: value.slice(0, 56), messages: [message] };
    setHistory((previous) => [conversation, ...previous.filter((item) => item.id !== conversation.id)].slice(0, 25));
    setActive(conversation.id);
    setDraft("");
    void run(conversation, simulateError);
    setSimulateError(false);
  }
  return <div className="site-width page-space">
    <div className="page-intro"><span className="pill pill-blue"><Sparkles size={15} /> Simulated assistant</span><h1>Shopping assistant</h1><p className="muted">Compare products or get help narrowing down your options.</p></div>
    <div className="chat-layout">
      <aside className="panel chat-sidebar">
        <Button variant="outline" disabled={!!pending || !ready} onClick={() => { setActive(null); setDraft(""); input.current?.focus(); }}><Plus size={17} /> New conversation</Button>
        <h2 className="meta">Conversation history</h2>
        <div className="chat-history">{history.length ? history.map((item) => <button key={item.id} type="button" className={active === item.id ? "active" : ""} aria-current={active === item.id || undefined} onClick={() => setActive(item.id)}><MessageSquare size={16} /><span>{item.title}</span></button>) : <p className="muted text-sm">Your conversations will appear here.</p>}</div>
      </aside>
      <section className="panel chat-panel" aria-label="Shopping assistant conversation">
        <div className="chat-messages">
          {!messages.length && <div className="chat-empty"><span className="profile-icon"><Sparkles size={27} /></span><h2>What are you shopping for?</h2><div className="chat-suggestions">{conversationService.prompts.map((prompt) => <Button key={prompt} variant="outline" size="sm" disabled={!!pending || !ready} onClick={() => send(prompt)}>{prompt}<ArrowUpRight size={14} /></Button>)}</div></div>}
          {messages.map((message) => <article key={message.id} className={"chat-message " + message.role}>
            <span className="meta">{message.role === "user" ? "You" : "Curio"}</span>
            <div className="markdown"><ReactMarkdown>{message.text}</ReactMarkdown></div>
            <References message={message} catalog={catalog} />
          </article>)}
          {pending?.id === active && pending && <article className="chat-message assistant" aria-busy="true">
            <span className="meta">Curio</span>{pending.text ? <div className="markdown"><ReactMarkdown>{pending.text}</ReactMarkdown></div> : <div className="typing" role="status">Preparing response<span>…</span></div>}
          </article>}
          {error && error.id === active && <div className="chat-error" role="alert"><p>{error.text}</p><Button variant="outline" size="sm" disabled={!current || !!pending} onClick={() => { if (current) void run(current, false); }}>Retry response</Button></div>}
          {!pending && lastReply?.followUps && <div className="chat-suggestions">{lastReply.followUps.map((prompt) => <Button key={prompt} variant="outline" size="sm" onClick={() => send(prompt)}>{prompt}</Button>)}</div>}
          <div ref={end} />
        </div>
        <div className="sr-only" role="status" aria-live="polite">{pending ? "Assistant is responding" : lastReply ? "Assistant response ready" : ""}</div>
        <form className="composer" onSubmit={(event) => { event.preventDefault(); send(draft); }}>
          <div className="composer-input"><textarea ref={input} aria-label="Your message" placeholder="Ask about products…" value={draft} maxLength={500} rows={2} onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(draft); } }} />
            {pending ? <Button aria-label="Stop response" size="icon" onClick={() => controller.current?.abort()}><Square size={17} /></Button> :
              <Button aria-label="Send message" type="submit" size="icon" variant="accent" disabled={!draft.trim() || !ready}><ArrowUp size={20} /></Button>}
          </div>
          <label className="muted text-sm flex gap-2 items-center"><input type="checkbox" checked={simulateError} disabled={!!pending} onChange={(event) => setSimulateError(event.target.checked)} /> Simulate an error on the next reply</label>
        </form>
      </section>
    </div>
  </div>;
}
