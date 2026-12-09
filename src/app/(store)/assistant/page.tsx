import { Chat } from "@/features/assistant/chat";
import { productService } from "@/services/catalog";

export const metadata = { title: "Shopping assistant" };
export default async function Page() { return <Chat catalog={await productService.list()} />; }
