import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "./product-card";
import type { Product } from "@/types/market";

export function ProductSection({ title, items, source, description, href, recommended = true }: { title: string; items: Product[]; source: string; description?: string; href?: string; recommended?: boolean }) {
  if (!items.length) return null;
  return <section className="market-section">
    <div className="section-heading">
      <div><h2>{title}</h2>{description && <p className="muted">{description}</p>}</div>
      {href && <Link className="text-link" href={href}>View all <ArrowRight size={16} /></Link>}
    </div>
    <div className="product-grid">{items.map((item) => <ProductCard key={item.id} item={item} source={source} recommended={recommended} />)}</div>
  </section>;
}
