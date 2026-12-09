"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn, money } from "@/lib/utils";
import { useCommerce } from "@/features/market/commerce";
import { interactionService } from "@/services/interactions";
import type { Product } from "@/types/market";

export function ProductCard({ item, source, list = false, recommended = false }: { item: Product; source: string; list?: boolean; recommended?: boolean }) {
  const { saved, add, toggleSaved, ready } = useCommerce();
  const card = useRef<HTMLElement>(null);
  const isSaved = saved.includes(item.id);

  useEffect(() => {
    const element = card.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      interactionService.capture({ type: "product_impression", productId: item.id, source });
      observer.disconnect();
    }, { threshold: .35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [item.id, source]);

  function track() {
    interactionService.capture({ type: "product_click", productId: item.id, source });
    if (recommended) interactionService.capture({ type: "recommendation_click", productId: item.id, source });
  }
  return <article className={cn("product-card", list && "product-card-list")} ref={card}>
    <div className="product-media">
      <Link href={"/products/" + item.id + "/"} onClick={track} tabIndex={-1} aria-hidden="true">
        <Image src={item.image} alt="" fill sizes={list ? "(max-width: 640px) 120px, 225px" : "(max-width: 640px) 50vw, (max-width: 950px) 33vw, 300px"} />
      </Link>
      {item.badge && <span className="product-badge">{item.badge}</span>}
      <Button className={cn("product-save", isSaved && "is-saved")} aria-pressed={isSaved} variant="ghost" size="icon" disabled={!ready} onClick={() => toggleSaved(item)} aria-label={(isSaved ? "Remove " : "Save ") + item.name + (isSaved ? " from wishlist" : " to wishlist")}><Heart /></Button>
    </div>
    <div className="product-copy">
      <span className="meta">{item.brand}</span>
      <h3><Link href={"/products/" + item.id + "/"} onClick={track}>{item.name}</Link></h3>
      <p className="rating"><Star size={14} fill="currentColor" /><span>{item.rating.toFixed(1)}</span><span className="muted">({item.reviewCount})</span></p>
      {list && <p className="product-list-summary muted">{item.summary}</p>}
      <div className="product-price">
        <div><strong>{money(item.price)}</strong>{item.originalPrice && <del>{money(item.originalPrice)}</del>}</div>
        <Button variant="outline" className="product-add" aria-label={"Add " + item.name + " to bag"} size="icon" disabled={!ready} onClick={() => add(item)}><ShoppingBag /></Button>
      </div>
    </div>
  </article>;
}
