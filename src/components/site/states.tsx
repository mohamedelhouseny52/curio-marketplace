import Link from "next/link";
import { CircleAlert, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ title, text, href, label }: { title: string; text: string; href?: string; label?: string }) {
  return <div className="empty-state"><PackageOpen size={30} /><h2>{title}</h2><p className="muted">{text}</p>{href && <Button asChild variant="outline"><Link href={href}>{label ?? "Browse products"}</Link></Button>}</div>;
}
export function ErrorState({ title = "Something went wrong", retry }: { title?: string; retry: () => void }) {
  return <div className="empty-state" role="alert"><CircleAlert size={27} /><h2>{title}</h2><Button onClick={retry} variant="outline">Try again</Button></div>;
}
export function ProductSkeleton({ count = 4 }: { count?: number }) {
  return <div className="product-grid" aria-busy="true" aria-label="Loading products" role="status">
    {Array.from({ length: count }, (_, i) => <div className="skeleton-card" key={i}><div className="skeleton skeleton-media" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /></div>)}
  </div>;
}
