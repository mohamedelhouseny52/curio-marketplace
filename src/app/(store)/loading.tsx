import { ProductSkeleton } from "@/components/site/states";

export default function Loading() {
  return <div className="site-width page-space">
    <div className="skeleton skeleton-heading mb-6" /><ProductSkeleton />
  </div>;
}
