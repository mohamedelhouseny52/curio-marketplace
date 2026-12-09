import { Brand } from "@/components/site/brand";
import { EmptyState } from "@/components/site/states";

export default function NotFound() {
  return <main id="main" className="site-width page-space"><Brand /><EmptyState title="Page not found" text="This page may have moved or the link may be outdated." href="/shop/" /></main>;
}
