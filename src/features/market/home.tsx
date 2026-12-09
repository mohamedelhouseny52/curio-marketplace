"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Headphones, Laptop, Smartphone, Watch, Cable, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProductSection } from "@/components/site/product-section";
import { useCommerce } from "./commerce";
import { recommendationService } from "@/services/discovery";
import { productService } from "@/services/catalog";
import type { Category, Product } from "@/types/market";

const categoryIcons = { Laptops: Laptop, Audio: Headphones, Mobile: Smartphone, Wearables: Watch, Accessories: Cable };
interface HomeProps { categories: Category[]; recommended: Product[]; trending: Product[]; offers: Product[] }
export function Home({ categories, recommended, trending, offers }: HomeProps) {
  const { ready, viewed, preferences } = useCommerce();
  const [local, setLocal] = useState<{ recent: Product[]; history: Product[]; recommendations: Product[] }>({ recent: [], history: [], recommendations: recommended });
  useEffect(() => {
    if (!ready) return;
    let active = true;
    Promise.all([
      productService.getMany(viewed.slice(0, 4)),
      viewed.length ? recommendationService.get({ kind: "history", viewedIds: viewed }) : null,
      recommendationService.get({ kind: "personalized", preferredCategories: preferences.categories }),
    ]).then(([recent, history, recommendations]) => {
      if (active) setLocal({ recent, history: history?.items ?? [], recommendations: recommendations.items });
    });
    return () => { active = false; };
  }, [viewed, preferences, ready]);
  return <div className="site-width home">
    <div className="hero-grid">
      <section className="hero-main">
        <div className="hero-art"><Image src="/images/hero-laptop.webp" alt="Silver laptop with a blue and lavender screen" fill sizes="(max-width: 680px) 90vw, 55vw" preload /></div>
        <div className="hero-copy">
          <span className="eyebrow">The workspace edit</span>
          <h1>Tech for the way<br className="hero-break" /> you work.</h1>
          <p>Thoughtfully selected tech for a more focused, productive workspace.</p>
          <Button asChild><Link href="/shop/?category=Laptops">Shop the edit <ArrowRight size={17} /></Link></Button>
        </div>
      </section>
      <section className="hero-assistant">
        <div className="hero-assistant-art"><Image src="/images/assistant-star.webp" alt="" fill sizes="200px" /></div>
        <div className="hero-assistant-copy">
          <Sparkles size={23} aria-hidden />
          <h2>Meet your shopping assistant.</h2>
          <p>Find the right tech, compare your options, and get answers as you shop.</p>
          <Link href="/assistant/" className="underlined-link">Try the Assistant <ArrowRight size={17} /></Link>
        </div>
      </section>
    </div>
    <section className="market-section">
      <div className="section-heading"><h2>Shop by category</h2></div>
      <div className="category-grid">
        {categories.map((category) => { const Icon = categoryIcons[category]; return <Link key={category} href={"/shop/?category=" + category}><Icon size={27} strokeWidth={1.65} /><span>{category}</span></Link>; })}
      </div>
    </section>
    <ProductSection title="Recommended for you" items={local.recommendations} source="home-personalized" href="/shop/" />
    <ProductSection title="Recently viewed" items={local.recent} source="home-recent" recommended={false} />
    <ProductSection title="Based on your browsing" items={local.history} source="home-history" />
    <ProductSection title="Trending now" items={trending} source="home-trending" href="/shop/?sort=rating" />
    <ProductSection title="Featured offers" items={offers} source="home-offers" href="/shop/?offer=1" recommended={false} />
  </div>;
}
