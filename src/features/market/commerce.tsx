"use client";

import { createContext, useCallback, useContext, useState, useRef, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useLocalState } from "@/hooks/use-local-state";
import { interactionService } from "@/services/interactions";
import { userService } from "@/services/catalog";
import type { CartLine, Order, Preferences, Product, User } from "@/types/market";

interface CommerceData { cart: CartLine[]; saved: string[]; viewed: string[]; orders: Order[]; preferences: Preferences }
interface Commerce extends CommerceData {
  ready: boolean; add: (products: Product | Product[], quantity?: number) => void;
  updateQuantity: (product: Product, quantity: number) => void;
  toggleSaved: (product: Product) => void; view: (id: string) => void;
  purchase: (catalog: Product[]) => void; savePreferences: (preferences: Preferences) => Promise<void>;
}
const Context = createContext<Commerce | null>(null);
export function CommerceProvider({ children, user }: { children: React.ReactNode; user: User }) {
  const [state, setState, ready] = useLocalState<CommerceData>("curio.commerce.v1", {
    cart: [], saved: [], viewed: [], orders: user.orders, preferences: user.preferences,
  });
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function notify(value: string) {
    setMessage(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3000);
  }
  function add(input: Product | Product[], quantity = 1) {
    const items = Array.isArray(input) ? input : [input];
    setState((current) => {
      const cart = new Map(current.cart.map((line) => [line.productId, line.quantity]));
      items.forEach((item) => cart.set(item.id, (cart.get(item.id) ?? 0) + quantity));
      return { ...current, cart: Array.from(cart, ([productId, quantity]) => ({ productId, quantity })) };
    });
    items.forEach((item) => interactionService.capture({ type: "add_to_cart", productId: item.id, quantity, userId: user.id }));
    notify(items.length > 1 ? "Bundle added to bag" : items[0].name + " added to bag");
  }
  function updateQuantity(item: Product, quantity: number) {
    const prior = state.cart.find((line) => line.productId === item.id)?.quantity ?? 0;
    if (quantity === prior) return;
    setState((current) => ({
      ...current,
      cart: quantity ? current.cart.map((line) => line.productId === item.id ? { ...line, quantity } : line)
        : current.cart.filter((line) => line.productId !== item.id),
    }));
    interactionService.capture({ type: quantity < prior ? "remove_from_cart" : "add_to_cart", productId: item.id, quantity: Math.abs(prior - quantity), userId: user.id });
    if (!quantity) notify(item.name + " removed");
  }
  function toggleSaved(item: Product) {
    const wasSaved = state.saved.includes(item.id);
    setState((current) => ({ ...current, saved: wasSaved ? current.saved.filter((id) => id !== item.id) : [...current.saved, item.id] }));
    interactionService.capture({ type: wasSaved ? "wishlist_remove" : "wishlist_add", productId: item.id, userId: user.id });
    notify(wasSaved ? "Removed from wishlist" : "Saved to wishlist");
  }
  const view = useCallback((id: string) => {
    setState((current) => ({ ...current, viewed: [id, ...current.viewed.filter((prior) => prior !== id)].slice(0, 12) }));
  }, [setState]);
  function purchase(catalog: Product[]) {
    if (!state.cart.length) return;
    const total = state.cart.reduce((sum, line) => sum + (catalog.find((item) => item.id === line.productId)?.price ?? 0) * line.quantity, 0);
    const id = "CU-" + crypto.randomUUID().slice(0, 6).toUpperCase();
    const order: Order = { id, total, lines: state.cart, date: new Date().toISOString() };
    setState((current) => ({ ...current, cart: [], orders: [order, ...current.orders] }));
    interactionService.capture({ type: "purchase", orderId: id, value: total, quantity: order.lines.reduce((sum, line) => sum + line.quantity, 0), userId: user.id });
    notify("Demo order placed");
  }
  async function savePreferences(value: Preferences) {
    const preferences = await userService.updatePreferences(user.id, value);
    setState((current) => ({ ...current, preferences }));
    notify("Preferences saved");
  }
  return <Context.Provider value={{ ...state, ready, add, updateQuantity, toggleSaved, view, purchase, savePreferences }}>
    {children}
    <div className="toast-region" role="status" aria-live="polite">
      {message && <span className="toast"><CheckCircle2 size={18} />{message}</span>}
    </div>
  </Context.Provider>;
}
export function useCommerce() {
  const context = useContext(Context);
  if (!context) throw new Error("The commerce context is missing.");
  return context;
}
