import { useEffect } from "react";
import { useMemoryStore } from "@/lib/memories";

export function StoreHydrator() {
  useEffect(() => {
    void useMemoryStore.persist.rehydrate();
  }, []);
  return null;
}
