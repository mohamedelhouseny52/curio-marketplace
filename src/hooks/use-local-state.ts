"use client";

import { useEffect, useState } from "react";

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const stored = localStorage.getItem(key);
        if (stored !== null) setValue(JSON.parse(stored) as T);
      } catch { /* Fall back to the default when storage is blocked. */ }
      setReady(true);
    });
    return () => { active = false; };
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The current session can continue. */ }
  }, [value, key, ready]);

  return [value, setValue, ready] as const;
}
