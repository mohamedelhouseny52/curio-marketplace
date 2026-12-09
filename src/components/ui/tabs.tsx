"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const TabsRoot = Tabs.Root;
export const TabsContent = Tabs.Content;
export function TabsList({ className, ...props }: React.ComponentProps<typeof Tabs.List>) {
  return <Tabs.List className={cn("tabs-list", className)} {...props} />;
}
export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof Tabs.Trigger>) {
  return <Tabs.Trigger className={cn("tabs-trigger", className)} {...props} />;
}
