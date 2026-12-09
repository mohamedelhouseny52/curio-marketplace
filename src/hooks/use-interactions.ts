"use client";

import { useSyncExternalStore } from "react";
import { interactionService } from "@/services/interactions";

export function useInteractions() {
  return useSyncExternalStore(interactionService.subscribe, interactionService.read, interactionService.serverSnapshot);
}
