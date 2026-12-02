import { useEffect } from "react";
import { useMemoryStore } from "@/lib/memories";
import { usePortraitStore } from "@/lib/portrait";

export function StoreHydrator() {
  useEffect(() => {
    void useMemoryStore.persist.rehydrate();
    void usePortraitStore.persist.rehydrate();
  }, []);
  return null;
}
