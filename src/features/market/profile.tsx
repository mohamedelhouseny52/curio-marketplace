"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, History, Settings2, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { EmptyState, ProductSkeleton } from "@/components/site/states";
import { ProductCard } from "@/components/site/product-card";
import { recommendationService } from "@/services/discovery";
import { day, money } from "@/lib/utils";
import { useCommerce } from "./commerce";
import type { Category, Preferences, Product, User } from "@/types/market";

const tabs = [
  { id: "orders", name: "Purchases", icon: ShoppingBag },
  { id: "wishlist", name: "Wishlist", icon: Heart },
  { id: "history", name: "Browsing history", icon: History },
  { id: "recommended", name: "Recommendations", icon: Sparkles },
  { id: "preferences", name: "Preferences", icon: Settings2 },
];
function PreferenceForm({ categories, initial }: { categories: Category[]; initial: Preferences }) {
  const { savePreferences } = useCommerce();
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    setSaving(true);
    setError("");
    try { await savePreferences(draft); } catch { setError("Preferences could not be saved. Try again."); } finally { setSaving(false); }
  }
  return <form className="panel padded preference-form" onSubmit={(event) => { event.preventDefault(); void save(); }}>
    <fieldset><legend>Favorite categories</legend><p className="muted">Choose the categories you want to see more often.</p>
      <div className="preference-categories mt-3">{categories.map((category) => <label key={category}><input type="checkbox" checked={draft.categories.includes(category)} onChange={() => setDraft((previous) => ({
        ...previous, categories: previous.categories.includes(category) ? previous.categories.filter((item) => item !== category) : [...previous.categories, category],
      }))} />{category}</label>)}</div>
    </fieldset>
    <label className="flex gap-2 items-center"><input type="checkbox" checked={draft.digest} onChange={(event) => setDraft({ ...draft, digest: event.target.checked })} /> Save my weekly digest preference</label>
    {error && <p role="alert" className="error-text">{error}</p>}
    <Button type="submit" variant="accent" disabled={saving}>{saving ? "Saving…" : "Save preferences"}</Button>
  </form>;
}

export function Profile({ user, catalog, categories }: { user: User; catalog: Product[]; categories: Category[] }) {
  const { ready, orders, saved, viewed, preferences } = useCommerce();
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const router = useRouter();
  const params = useSearchParams();
  const tab = tabs.find((item) => item.id === params.get("tab"))?.id ?? "orders";
  useEffect(() => {
    if (!ready || tab !== "recommended") return;
    let active = true;
    recommendationService.get({ kind: "personalized", userId: user.id, preferredCategories: preferences.categories })
      .then((data) => { if (active) setRecommendations(data.items); });
    return () => { active = false; };
  }, [preferences.categories, ready, tab, user.id]);
  const resolve = (ids: string[]) => ids.flatMap((id) => { const item = catalog.find((value) => value.id === id); return item ? [item] : []; });

  return <div className="site-width page-space">
    <div className="profile-heading"><span className="profile-icon"><UserRound size={27} /></span><div><h1>Your account</h1><p className="muted">{user.name} · {user.email}</p></div></div>
    {!ready ? <ProductSkeleton /> : <TabsRoot value={tab} onValueChange={(value) => router.replace("/profile/?tab=" + value, { scroll: false })}>
      <TabsList aria-label="Account sections">{tabs.map(({id, name, icon: Icon}) => <TabsTrigger key={id} value={id}><Icon size={16}/>{name}</TabsTrigger>)}</TabsList>
      <TabsContent value="orders">
        <div className="section-heading"><h2>Purchase history</h2></div>
        <div className="order-list">{orders.length ? orders.map((order) => <article key={order.id} className="panel padded">
          <div className="between gap-4"><div><strong>{order.id}</strong><p className="muted">{day(order.date)}</p></div><span className="pill">Demo order</span></div>
          <ul className="mt-3">{order.lines.map((line) => <li className="between gap-3" key={line.productId}><span>{catalog.find((item) => item.id === line.productId)?.name ?? line.productId}</span><span className="muted">× {line.quantity}</span></li>)}</ul>
          <p className="order-total between"><span>Total</span><strong>{money(order.total)}</strong></p>
        </article>) : <EmptyState title="No orders yet" text="Your demo purchases will appear here." href="/shop/" />}</div>
      </TabsContent>
      <TabsContent value="wishlist">
        <div className="section-heading"><h2>Wishlist</h2></div>
        {saved.length ? <div className="product-grid">{resolve(saved).map((item) => <ProductCard key={item.id} item={item} source="wishlist" />)}</div> : <EmptyState title="Nothing saved yet" text="Select the heart on a product to save it here." href="/shop/" />}
      </TabsContent>
      <TabsContent value="history">
        <div className="section-heading"><h2>Browsing history</h2></div>
        {viewed.length ? <div className="product-grid">{resolve(viewed).map((item) => <ProductCard key={item.id} item={item} source="profile-history" />)}</div> : <EmptyState title="No recent views" text="Products you open will appear here." href="/shop/" />}
      </TabsContent>
      <TabsContent value="recommended">
        <div className="section-heading"><h2>Recommended for you</h2></div>
        {recommendations.length ? <div className="product-grid">{recommendations.map((item) => <ProductCard key={item.id} item={item} recommended source="profile-personalized" />)}</div> : <ProductSkeleton />}
      </TabsContent>
      <TabsContent value="preferences"><div className="section-heading"><h2>Shopping preferences</h2></div><PreferenceForm categories={categories} initial={preferences} /></TabsContent>
    </TabsRoot>}
  </div>;
}
