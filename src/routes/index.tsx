import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { HouseFacade, STAR_DAY_NUMBERS } from "@/components/house-facade";
import { dayNumbersWithMemories, useMemoryStore } from "@/lib/memories";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const memories = useMemoryStore((state) => state.memories);
  const counts = useMemo(() => dayNumbersWithMemories(memories), [memories]);

  const openDay = (day: number) => {
    void navigate({ to: "/calendar", search: { day, focus: Date.now() } });
  };

  const openJournal = () => {
    void navigate({ to: "/calendar", search: {} });
  };

  return (
    <main className="min-h-screen bg-facade text-ink">
      <header className="mx-auto flex w-full max-w-6xl items-end justify-between gap-4 px-4 py-4 sm:px-6">
        <div>
          <p className="font-display text-3xl leading-none tracking-widest text-gold-deep">ÉTOILE</p>
          <p className="mt-1 text-sm text-muted">บ้านดาว · แตะเลขเพื่อเปิดวันนั้น</p>
        </div>
        <button
          type="button"
          onClick={openJournal}
          className="shrink-0 border border-gold bg-sheet px-4 py-2 text-sm text-gold-deep"
        >
          สมุดปฏิทิน
        </button>
      </header>

      <HouseFacade counts={counts} onPick={openDay} onOpenJournal={openJournal} />

      <p className="mx-auto mt-3 max-w-6xl px-4 text-center text-sm text-muted sm:px-6">
        วงทองคือวันที่มีบันทึก ถ้าเลขเดียวกันคนละเดือน จะเปิดบันทึกล่าสุดก่อนเสมอ
      </p>

      <nav className="mx-auto mt-4 w-full max-w-lg px-4 pb-10 md:hidden" aria-label="เลือกวันที่">
        <p className="mb-3 text-center text-sm text-muted">หรือเลือกวันที่</p>
        <div className="grid grid-cols-7 gap-2">
          {STAR_DAY_NUMBERS.slice()
            .sort((a, b) => a - b)
            .map((day) => {
              const count = counts.get(day) ?? 0;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => openDay(day)}
                  className={
                    "flex h-11 items-center justify-center font-display text-xl " +
                    (count > 0
                      ? "bg-cream text-gold-deep ring-1 ring-gold"
                      : "bg-sheet text-ink ring-1 ring-line")
                  }
                  aria-label={
                    count > 0 ? `วันที่ ${day} มีบันทึก ${count} รายการ` : `วันที่ ${day}`
                  }
                >
                  {day}
                </button>
              );
            })}
        </div>
      </nav>
    </main>
  );
}
