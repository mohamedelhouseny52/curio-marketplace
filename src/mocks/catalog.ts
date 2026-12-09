import type { Category, Product, Review, User } from "@/types/market";

export const categories: Category[] = ["Laptops", "Audio", "Mobile", "Wearables", "Accessories"];
type Seed = [id: string, name: string, brand: string, category: Category, price: number, rating: number, reviews: number, summary: string, specs: Record<string, string>, original?: number, badge?: string];
const seeds: Seed[] = [
  ["aero-14", "AeroBook 14", "Aero", "Laptops", 37999, 4.8, 128, "A light, all-day laptop for development, research and everyday work.", { Memory: "16 GB", Storage: "512 GB NVMe", Display: "14-inch 2.8K", Battery: "Up to 16 hours", Weight: "1.28 kg" }, 41999, "Top pick"],
  ["form-studio", "Studio Wireless", "Form", "Audio", 6499, 4.9, 302, "Rich, balanced sound with active noise cancellation for long focus sessions.", { Battery: "Up to 38 hours", Connectivity: "Bluetooth 5.3", Weight: "254 g", Finish: "Graphite" }, 7499, "Bestseller"],
  ["tempo-watch", "Tempo Watch S", "Tempo", "Wearables", 7999, 4.7, 97, "An everyday smartwatch with a bright display and reliable activity tracking.", { Display: "1.8-inch OLED", Battery: "Up to 3 days", Water: "5 ATM", Finish: "Graphite" }],
  ["orbit-one", "Orbit One 5G", "Orbit", "Mobile", 25999, 4.6, 212, "A compact 5G phone with an excellent OLED screen and a capable dual camera.", { Display: "6.2-inch OLED", Storage: "256 GB", Camera: "50 MP dual", Battery: "4,500 mAh" }],
  ["form-keys", "Keys 75", "Form", "Accessories", 3199, 4.5, 86, "A compact mechanical keyboard with quiet tactile switches and a warm ivory finish.", { Layout: "75%", Switches: "Tactile", Connectivity: "USB-C / Bluetooth", Finish: "Ivory" }],
  ["form-pocket", "Pocket Speaker", "Form", "Audio", 2799, 4.3, 56, "A small wireless speaker with room-filling sound and a woven finish.", { Battery: "Up to 14 hours", Protection: "IP67", Connectivity: "Bluetooth 5.3", Weight: "470 g" }, 3299],
  ["form-buds", "Air Buds Pro", "Form", "Audio", 4699, 4.6, 173, "Pocketable earbuds with a charging case and an ambient listening mode.", { Battery: "Up to 28 hours with case", Protection: "IPX4", Connectivity: "Bluetooth 5.3", Finish: "Pearl" }],
  ["aero-flow", "FlowBook 15", "Aero", "Laptops", 32999, 4.5, 71, "A roomy 15-inch development laptop with ample memory and storage.", { Memory: "16 GB", Storage: "1 TB NVMe", Display: "15.6-inch IPS", Battery: "Up to 11 hours", Weight: "1.62 kg" }, 35999, "Good value"],
  ["orbit-lite", "Orbit Lite", "Orbit", "Mobile", 14999, 4.4, 108, "A practical everyday phone with a fluid display and dependable battery life.", { Display: "6.5-inch 120 Hz", Storage: "128 GB", Camera: "48 MP", Battery: "5,000 mAh" }],
  ["tempo-active", "Tempo Active", "Tempo", "Wearables", 4899, 4.4, 63, "A light activity watch with sport profiles and a soft blue band.", { Display: "1.6-inch OLED", Battery: "Up to 5 days", Water: "5 ATM", Finish: "Sky blue" }],
  ["form-pointer", "Pointer S", "Form", "Accessories", 1299, 4.2, 42, "A quiet, precise wireless mouse for a tidy desk.", { Sensitivity: "2,400 DPI", Connectivity: "Bluetooth / USB", Battery: "Up to 60 days", Weight: "70 g" }],
  ["aero-dock", "Link 6 USB-C Hub", "Aero", "Accessories", 1899, 4.7, 203, "Add a display and essential ports with a single USB-C connection.", { Ports: "HDMI, USB-A ×2, USB-C, SD, microSD", Display: "4K at 30 Hz", Power: "100 W passthrough", Finish: "Graphite" }],
];
export const products: Product[] = seeds.map(([id, name, brand, category, price, rating, reviewCount, summary, specifications, originalPrice, badge]) => ({
  id, name, brand, category, price, rating, reviewCount, summary, specifications, originalPrice, badge,
  image: "/images/" + id + ".webp",
  detailImage: id === "aero-14" ? "/images/hero-laptop.webp" : "/images/" + id + "-detail.webp",
}));
const reviewCopy: Record<Category, [string, string]> = {
  Laptops: ["A good daily laptop", "I used it for a full day of writing and browser work. The keyboard is comfortable and the screen is sharp."],
  Audio: ["Easy to listen to for hours", "The sound stays clear at low volumes and switching between my phone and laptop is quick."],
  Mobile: ["Good everyday size", "The screen is bright outdoors and the battery comfortably gets me through a workday."],
  Wearables: ["Comfortable on long walks", "The band is comfortable and the display is easy to read in daylight."],
  Accessories: ["Fits my desk setup", "It was easy to set up and has been reliable through a week of daily use."],
};
export function reviewsFor(product: Product): Review[] {
  const [title, body] = reviewCopy[product.category];
  return [
    { id: product.id + "-1", author: "Mariam A.", rating: 5, title, body, date: "2026-11-18" },
    { id: product.id + "-2", author: "Omar H.", rating: 4, title: "Worth the price", body: "It arrived in good condition and matched the description. I would have liked clearer setup instructions in the box.", date: "2026-11-08" },
  ];
}
export const user: User = {
  id: "demo-customer", name: "Nour Hassan", email: "nour@example.com",
  preferences: { categories: ["Laptops", "Audio"], digest: false },
  orders: [{ id: "CU-1048", date: "2026-11-25", lines: [{ productId: "form-pocket", quantity: 1 }], total: 2799 }],
};
