"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogRoot, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/site/states";
import { money } from "@/lib/utils";
import { useCommerce } from "./commerce";
import type { Product } from "@/types/market";

export function Cart({ catalog }: { catalog: Product[] }) {
  const { cart, ready, purchase, updateQuantity } = useCommerce();
  const [open, setOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const lines = cart.flatMap((line) => {
    const item = catalog.find((entry) => entry.id === line.productId);
    return item ? [{ ...line, item }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  return <div className="site-width page-space">
    <div className="page-intro"><h1>Shopping bag</h1><p className="muted">Review your items before checkout.</p></div>
    {!ready ? <div className="skeleton skeleton-heading" aria-label="Loading bag" role="status" /> :
      ordered ? <div className="panel padded order-confirmation"><Check size={32} /><h2>Demo order placed</h2><p className="muted">You can review it in your purchase history.</p>
        <Button asChild><Link href="/profile/?tab=orders">View purchase history <ArrowRight size={17} /></Link></Button><Button variant="outline" asChild><Link href="/shop/">Continue shopping</Link></Button></div> :
      !lines.length ? <EmptyState title="Your bag is empty" text="Add something you like from the shop." href="/shop/" /> :
      <div className="cart-grid">
        <ul className="panel cart-lines">{lines.map(({item, quantity}) => <li key={item.id}>
          <Link href={"/products/" + item.id + "/"} className="cart-image" tabIndex={-1} aria-hidden="true"><Image src={item.image} alt="" fill sizes="112px" /></Link>
          <div className="cart-item-name"><p className="meta">{item.brand}</p><Link href={"/products/" + item.id + "/"}>{item.name}</Link><p className="muted">{money(item.price)}</p></div>
          <div className="cart-controls">
            <div className="quantity" role="group" aria-label={"Quantity for " + item.name}>
              <Button variant="ghost" size="icon" aria-label={"Decrease " + item.name + " quantity"} onClick={() => updateQuantity(item, quantity - 1)}><Minus size={15} /></Button>
              <output>{quantity}</output><Button variant="ghost" size="icon" aria-label={"Increase " + item.name + " quantity"} onClick={() => updateQuantity(item, quantity + 1)}><Plus size={15} /></Button>
            </div>
            <Button variant="ghost" size="icon" aria-label={"Remove " + item.name} onClick={() => updateQuantity(item, 0)}><Trash2 size={18} /></Button>
          </div>
        </li>)}</ul>
        <aside className="panel padded order-summary">
          <h2>Order summary</h2><div className="between"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
          <div className="between"><span>Delivery</span><span>Free</span></div>
          <div className="between order-total"><strong>Total</strong><strong>{money(subtotal)}</strong></div>
          <DialogRoot open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="accent">Demo checkout <ArrowRight size={17} /></Button></DialogTrigger>
            <DialogContent title="Confirm demo order" description="This places an order in your local purchase history. No payment is collected.">
              <div className="between gap-2"><strong>{money(subtotal)}</strong><Button variant="accent" onClick={() => { purchase(catalog); setOrdered(true); setOpen(false); }}>Place demo order</Button></div>
            </DialogContent>
          </DialogRoot>
        </aside>
      </div>}
  </div>;
}
