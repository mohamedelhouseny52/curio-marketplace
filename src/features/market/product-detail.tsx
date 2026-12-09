"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Heart, Minus, Plus, RotateCcw, ShoppingBag, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/tabs";
import { ProductSection } from "@/components/site/product-section";
import { useCommerce } from "./commerce";
import { interactionService } from "@/services/interactions";
import { day, money } from "@/lib/utils";
import type { Product, Review } from "@/types/market";

export function ProductDetail({ item, reviews, similar, bundle, alsoViewed }: { item: Product; reviews: Review[]; similar: Product[]; bundle: Product[]; alsoViewed: Product[] }) {
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { add, saved, toggleSaved, ready, view } = useCommerce();
  const isSaved = saved.includes(item.id);
  const images = [item.image, item.detailImage];
  useEffect(() => {
    if (!ready) return;
    view(item.id);
    interactionService.capture({ type: "product_view", productId: item.id, source: "product-detail" });
    let started = document.hidden ? null : performance.now();
    function flush() {
      if (started === null) return;
      const durationMs = Math.round(performance.now() - started);
      started = null;
      if (durationMs > 0) interactionService.capture({ type: "product_view_duration", productId: item.id, durationMs });
    }
    function onVisibility() {
      if (document.hidden) flush();
      else started = performance.now();
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [item.id, ready, view]);

  return <div className="site-width page-space">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={14} /><Link href={"/shop/?category=" + item.category}>{item.category}</Link><ChevronRight size={14} /><span>{item.name}</span></nav>
    <div className="detail-grid">
      <div className="gallery">
        <div className="gallery-large"><Image src={images[photo]} alt={item.name + (photo ? " detail" : " product view")} fill sizes="(max-width: 760px) 100vw, 55vw" preload={photo === 0} /></div>
        <div className="gallery-thumbs" aria-label="Product photos">
          {images.map((src, index) => <button key={src} className="gallery-thumb" aria-pressed={photo === index} aria-label={index ? "Detail photo" : "Main photo"} onClick={() => setPhoto(index)}><Image src={src} alt="" fill sizes="76px" /></button>)}
        </div>
      </div>
      <div className="detail-info">
        <p className="meta">{item.brand} · {item.category}</p>
        <h1>{item.name}</h1>
        <div className="rating mb-4"><Star size={16} fill="currentColor" /> <strong>{item.rating.toFixed(1)}</strong><span className="muted">({item.reviewCount} ratings)</span></div>
        <p className="muted">{item.summary}</p>
        <p className="detail-price"><strong>{money(item.price)}</strong>{item.originalPrice && <del>{money(item.originalPrice)}</del>}</p>
        <p className="availability"><span /> In stock</p>
        <div className="detail-actions">
          <div className="quantity" role="group" aria-label="Quantity">
            <Button size="icon" variant="ghost" disabled={quantity === 1} aria-label="Decrease quantity" onClick={() => setQuantity(quantity - 1)}><Minus size={16} /></Button>
            <output>{quantity}</output>
            <Button size="icon" variant="ghost" disabled={quantity === 20} aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></Button>
          </div>
          <Button variant="accent" disabled={!ready} onClick={() => add(item, quantity)}><ShoppingBag size={18} /> Add to bag</Button>
          <Button variant="outline" size="icon" disabled={!ready} aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={isSaved} className={isSaved ? "is-saved" : ""} onClick={() => toggleSaved(item)}><Heart size={20} /></Button>
        </div>
        <div className="delivery"><span><Truck size={19} /> Delivery across Egypt</span><span><RotateCcw size={18} /> 14-day returns in this demo catalog</span></div>
      </div>
    </div>
    <TabsRoot defaultValue="specs" className="detail-tabs">
      <TabsList aria-label="Product information"><TabsTrigger value="specs">Specifications</TabsTrigger><TabsTrigger value="description">Description</TabsTrigger><TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger></TabsList>
      <TabsContent value="specs"><dl className="spec-list">{Object.entries(item.specifications).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></TabsContent>
      <TabsContent value="description"><div className="panel padded"><h2>About the {item.name}</h2><p className="muted mt-2">{item.summary}</p></div></TabsContent>
      <TabsContent value="reviews"><div className="review-list">{reviews.map((review) => <article className="panel padded" key={review.id}><div className="between gap-3"><h3>{review.title}</h3><span className="rating"><Star size={15} fill="currentColor" />{review.rating}/5</span></div><p className="mt-2">{review.body}</p><p className="muted mt-3 text-sm">{review.author} · {day(review.date)}</p></article>)}</div></TabsContent>
    </TabsRoot>
    {bundle.length > 0 && <section className="market-section">
      <div className="section-heading"><h2>Frequently bought together</h2></div>
      <div className="panel bundle">
        <div className="bundle-items">{[item, ...bundle].map((product) => <Link key={product.id} href={"/products/" + product.id + "/"} onClick={() => interactionService.capture({ type: "recommendation_click", productId: product.id, source: "product-bundle" })}><div><Image src={product.image} alt="" fill sizes="104px" /></div><span>{product.name}</span></Link>)}</div>
        <div><p className="muted text-sm">Bundle total</p><strong>{money([item, ...bundle].reduce((sum, product) => sum + product.price, 0))}</strong><Button disabled={!ready} onClick={() => add([item, ...bundle])}>Add bundle to bag</Button></div>
      </div>
    </section>}
    <ProductSection title="Similar products" items={similar} source="product-similar" />
    <ProductSection title="Customers also viewed" items={alsoViewed} source="product-also-viewed" />
  </div>;
}
