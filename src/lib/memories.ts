import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const KINDS = ["birthday", "anniversary", "milestone"] as const;
export type MemoryKind = (typeof KINDS)[number];

export type Memory = {
  id: string;
  title: string;
  date: string;
  kind: MemoryKind;
  note: string;
  createdAt: number;
  updatedAt: number;
};

export const KIND_LABEL: Record<MemoryKind, string> = {
  birthday: "วันเกิด",
  anniversary: "วันครบรอบแต่งงาน",
  milestone: "วันสำคัญ",
};

const SEED: Memory[] = [
  {
    id: "seed-anniversary",
    title: "วันครบรอบแต่งงาน",
    date: "2016-12-15",
    kind: "anniversary",
    note: "ดินเนอร์ที่บ้าน ดอกกุหลาบสีครีม และแหวนวงเดิม",
    createdAt: Date.parse("2026-02-01T10:00:00"),
    updatedAt: Date.parse("2026-02-01T10:00:00"),
  },
  {
    id: "seed-birthday-15",
    title: "วันเกิดคุณแม่",
    date: "1992-03-15",
    kind: "birthday",
    note: "เค้กมะพร้าวอ่อน รูปครอบครัวบนโต๊ะอาหาร",
    createdAt: Date.parse("2024-03-10T09:00:00"),
    updatedAt: Date.parse("2024-03-10T09:00:00"),
  },
  {
    id: "seed-birthday-6",
    title: "วันเกิด",
    date: "2021-06-06",
    kind: "birthday",
    note: "เป่าเทียนหกเล่มที่ระเบียงบ้าน",
    createdAt: Date.parse("2025-06-01T08:00:00"),
    updatedAt: Date.parse("2025-06-01T08:00:00"),
  },
  {
    id: "seed-christmas",
    title: "คริสต์มาสที่บ้าน",
    date: "2025-12-25",
    kind: "milestone",
    note: "จุดไฟริมหน้าต่างดาวทั้งคืน",
    createdAt: Date.parse("2025-12-20T18:00:00"),
    updatedAt: Date.parse("2025-12-20T18:00:00"),
  },
  {
    id: "seed-new-year",
    title: "วันขึ้นปีใหม่",
    date: "2026-01-01",
    kind: "milestone",
    note: "คำอวยพรแรกของปี เขียนไว้ในสมุดเล่มนี้",
    createdAt: Date.parse("2026-01-01T00:05:00"),
    updatedAt: Date.parse("2026-01-01T00:05:00"),
  },
];

type Draft = {
  title: string;
  date: string;
  kind: MemoryKind;
  note: string;
};

type MemoryState = {
  memories: Memory[];
  hydrated: boolean;
  addMemory: (draft: Draft) => Memory;
  updateMemory: (id: string, draft: Draft) => void;
  removeMemory: (id: string) => void;
};

function isKind(value: unknown): value is MemoryKind {
  return typeof value === "string" && (KINDS as readonly string[]).includes(value);
}

function isMemory(value: unknown): value is Memory {
  if (!value || typeof value !== "object") return false;
  const item = value as Memory;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    isKind(item.kind) &&
    typeof item.note === "string" &&
    typeof item.createdAt === "number" &&
    typeof item.updatedAt === "number"
  );
}

export const useMemoryStore = create<MemoryState>()(
  persist(
    (set, get) => ({
      memories: SEED,
      hydrated: false,
      addMemory: (draft) => {
        const now = Date.now();
        const memory: Memory = {
          id: crypto.randomUUID(),
          title: draft.title.trim(),
          date: draft.date,
          kind: draft.kind,
          note: draft.note.trim(),
          createdAt: now,
          updatedAt: now,
        };
        set({ memories: [memory, ...get().memories] });
        return memory;
      },
      updateMemory: (id, draft) => {
        set({
          memories: get().memories.map((memory) =>
            memory.id === id
              ? {
                  ...memory,
                  title: draft.title.trim(),
                  date: draft.date,
                  kind: draft.kind,
                  note: draft.note.trim(),
                  updatedAt: Date.now(),
                }
              : memory,
          ),
        });
      },
      removeMemory: (id) => {
        set({ memories: get().memories.filter((memory) => memory.id !== id) });
      },
    }),
    {
      name: "etoile-memories",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ memories: state.memories }),
      merge: (persisted, current) => {
        const stored = persisted as { memories?: unknown } | undefined;
        const memories = Array.isArray(stored?.memories)
          ? stored.memories.filter(isMemory)
          : current.memories;
        return { ...current, memories };
      },
      onRehydrateStorage: () => () => {
        useMemoryStore.setState({ hydrated: true });
      },
    },
  ),
);

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dayOfMonth(iso: string): number {
  return Number(iso.slice(8, 10));
}

export function byLatestSave(a: Memory, b: Memory): number {
  return b.updatedAt - a.updatedAt || b.createdAt - a.createdAt;
}

export function memoriesOnDayNumber(memories: Memory[], day: number): Memory[] {
  return memories.filter((memory) => dayOfMonth(memory.date) === day).sort(byLatestSave);
}

export function focusDateForDay(memories: Memory[], day: number, today = new Date()): Date {
  const latest = memoriesOnDayNumber(memories, day)[0];
  if (latest) return parseISODate(latest.date);
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return new Date(today.getFullYear(), today.getMonth(), Math.min(day, last));
}

export function dayNumbersWithMemories(memories: Memory[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const memory of memories) {
    const day = dayOfMonth(memory.date);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}
