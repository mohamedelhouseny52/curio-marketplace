"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowUpRight, Box, FlaskConical, LayoutDashboard, Search, ShoppingBag, Sparkles } from "lucide-react";
import { Brand } from "@/components/site/brand";

const tabs = [
  { title: "Overview", href: "/workspace/", icon: LayoutDashboard },
  { title: "Machine learning", href: "/workspace/ml/", icon: Box },
  { title: "Search lab", href: "/workspace/search/", icon: Search },
  { title: "Generative AI", href: "/workspace/generative/", icon: Sparkles },
  { title: "Interactions", href: "/workspace/interactions/", icon: Activity },
];
export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div className="workspace">
    <aside className="workspace-rail">
      <div className="workspace-brand"><Brand /><p><FlaskConical size={16} /> AI Workspace</p></div>
      <nav aria-label="Engineering workspace" className="workspace-nav">{tabs.map(({title, href, icon: Icon}) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={18} /><span>{title}</span></Link>)}</nav>
      <Link href="/" className="workspace-back"><ShoppingBag size={17} /> Back to store <ArrowUpRight size={14} /></Link>
    </aside>
    <main id="main" className="workspace-main"><div className="workspace-inner">{children}</div></main>
  </div>;
}
