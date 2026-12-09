"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, FlaskConical, Heart, Menu, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import { useCommerce } from "@/features/market/commerce";
import { Brand } from "@/components/site/brand";
import { SearchBar } from "@/components/site/search-bar";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogRoot, DialogTrigger } from "@/components/ui/dialog";
import type { Category } from "@/types/market";

export function StoreShell({ children, categories, suggestions }: { children: React.ReactNode; categories: Category[]; suggestions: string[] }) {
  const { cart } = useCommerce();
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const nav = [{ label: "Shop all", href: "/shop/" }, ...categories.map((category) => ({ label: category, href: "/shop/?category=" + category }))];
  return <>
    <header className="store-header">
      <div className="site-width header-main">
        <Brand />
        <SearchBar suggestions={suggestions} />
        <div className="header-actions">
          <Link href="/assistant/" className="assistant-link" aria-label="Shopping assistant"><Sparkles size={19} /><span>Assistant</span></Link>
          <Button asChild variant="ghost" size="icon" className="header-wishlist"><Link href="/profile/?tab=wishlist" aria-label="Wishlist"><Heart /></Link></Button>
          <Button asChild variant="ghost" size="icon" className="header-account"><Link href="/profile/" aria-label="Account"><UserRound /></Link></Button>
          <Button asChild variant="ghost" size="icon"><Link className="bag-link" href="/cart/" aria-label={count ? "Shopping bag, " + count + " items" : "Shopping bag"}><ShoppingBag />{count > 0 && <span className="bag-count">{count}</span>}</Link></Button>
          <DialogRoot open={menu} onOpenChange={setMenu}>
            <DialogTrigger asChild><Button className="mobile-menu" variant="ghost" size="icon" aria-label="Open navigation"><Menu /></Button></DialogTrigger>
            <DialogContent title="Explore Curio" description="Browse the store or open your account.">
              <nav className="mobile-links" aria-label="Mobile navigation">
                {[...nav, {label:"Shopping assistant", href:"/assistant/"}, {label:"Account",href:"/profile/"}, {label:"Wishlist",href:"/profile/?tab=wishlist"}, { label:"AI Workspace", href:"/workspace/" }].map((link) => <DialogClose asChild key={link.href}><Link href={link.href}>{link.label}<ArrowUpRight size={15} /></Link></DialogClose>)}
              </nav>
            </DialogContent>
          </DialogRoot>
        </div>
      </div>
      <div className="secondary-nav">
        <nav className="site-width" aria-label="Marketplace">
          {nav.map((link) => <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}>{link.label}</Link>)}
          <Link className="workspace-link" href="/workspace/"><FlaskConical size={16} /> AI Workspace <ArrowUpRight size={14} /></Link>
        </nav>
      </div>
    </header>
    <main id="main">{children}</main>
    <footer className="store-footer">
      <div className="site-width footer-inner">
        <div><Brand /><p className="muted">Thoughtfully selected tech.</p></div>
        <nav aria-label="Footer"><Link href="/shop/">Shop</Link><Link href="/assistant/">Assistant</Link><Link href="/profile/">Account</Link><Link href="/workspace/">AI Workspace <ArrowUpRight size={14} /></Link></nav>
        <span className="muted text-sm">Egypt · EGP</span>
      </div>
    </footer>
  </>;
}
