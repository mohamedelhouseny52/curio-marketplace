import { Cart } from "@/features/market/cart";
import { productService } from "@/services/catalog";

export const metadata = { title: "Shopping bag" };
export default async function Page() { return <Cart catalog={await productService.list()} />; }
