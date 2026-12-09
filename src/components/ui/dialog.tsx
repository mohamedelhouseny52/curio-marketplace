"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./button";

export const DialogRoot = Dialog.Root;
export const DialogTrigger = Dialog.Trigger;
export const DialogClose = Dialog.Close;

export function DialogContent({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <Dialog.Portal>
    <Dialog.Overlay className="dialog-overlay" />
    <Dialog.Content className="dialog-content">
      <div className="between gap-4">
        <Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
        <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close dialog"><X /></Button></Dialog.Close>
      </div>
      <Dialog.Description className="muted mb-4">{description}</Dialog.Description>
      {children}
    </Dialog.Content>
  </Dialog.Portal>;
}
