"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { writeStorage } from "@/lib/storage";

export function useLocalStorageState<T>(
  key: string,
  fallback: T
): [T, (next: T | ((prev: T) => T)) => void] {
  const cacheRef = useRef<{ raw: string | null; value: T }>({
    raw: null,
    value: fallback,
  });

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handleCustom = (e: Event) => {
        const ce = e as CustomEvent<{ key?: string; cleared?: boolean }>;
        if (ce.detail?.cleared || ce.detail?.key === key) {
          onStoreChange();
        }
      };
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      window.addEventListener("studentkit-storage-change", handleCustom);
      window.addEventListener("storage", handleStorage);
      return () => {
        window.removeEventListener("studentkit-storage-change", handleCustom);
        window.removeEventListener("storage", handleStorage);
      };
    },
    [key]
  );

  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === cacheRef.current.raw) {
        return cacheRef.current.value;
      }
      if (raw === null) {
        cacheRef.current = { raw: null, value: fallback };
        return fallback;
      }
      const parsed = JSON.parse(raw) as T;
      cacheRef.current = { raw, value: parsed };
      return parsed;
    } catch {
      return fallback;
    }
  }, [key, fallback]);

  const getServerSnapshot = useCallback((): T => fallback, [fallback]);

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setState = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      writeStorage(key, resolved);
    },
    [key, getSnapshot]
  );

  return [state, setState];
}
