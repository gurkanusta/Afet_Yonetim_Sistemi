"use client";

import { useEffect, useState } from "react";

/** Bir değişkeni belirli süre sabit kaldıktan sonra güncel olarak yansıtır. */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
