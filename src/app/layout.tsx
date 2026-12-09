import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Curio · Shop smarter", template: "%s · Curio" },
  description: "Discover thoughtfully selected tech for work, play, and everything in between.",
  icons: { icon: "/curio-mark.svg" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a>{children}</body></html>;
}
