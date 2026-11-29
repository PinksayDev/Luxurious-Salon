"use client";

import { useEffect, useState } from "react";

/** Returns `value` only after it stops changing for `delay` ms (so search doesn't fire on every keystroke). */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
