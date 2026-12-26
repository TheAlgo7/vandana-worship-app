import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and during hydration, true right after. Gate anything
 * read from localStorage behind this so the first client render matches the
 * server markup (React does not repair mismatched attributes or styles).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
