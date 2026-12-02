import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { Cake, Heart, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import {
  byLatestSave,
  dayOfMonth,
  focusDateForDay,
  KIND_LABEL,
  parseISODate,
  toISODate,
  useMemoryStore,
  type Memory,
  type MemoryKind,
} from "@/lib/memories";

type CalendarSearch = { day?: number; focus?: number };

export const Route = createFileRoute("/calendar")({
  validateSearch: (search: Record<string, unknown>): CalendarSearch => {
    const day = Number(search.day);
    const focus = Number(search.focus);
    const parsed: CalendarSearch = {};
    if (Number.isInteger(day) && day >= 1 && day <= 31) parsed.day = day;
    if (Number.isFinite(focus) && focus > 0) parsed.focus = focus;
    return parsed;
  },
  component: CalendarPage,
});

const KIND_ICON = {
  birthday: Cake,
  anniversary: Heart,
  milestone: Star,
} as const;

type Draft = {
  id?: string;
  title: string;
  date: string;
  kind: MemoryKind;
  note: string;
};

function emptyDraft(date: string): Draft {
  return { title: "", date, kind: "milestone", note: "" };
}

function formatThai(date: Date): string {
  return `${format(date, "EEEE d MMMM", { locale: th })} ${date.getFullYear() + 543}`;
}

function CalendarPage() {
  const { day, focus } = Route.useSearch();
  const navigate = useNavigate();
  const memories = useMemoryStore((state) => state.memories);
  const hydrated = useMemoryStore((state) => state.hydrated);
  const addMemory = useMemoryStore((state) => state.addMemory);
  const updateMemory = useMemoryStore((state) => state.updateMemory);
  const removeMemory = useMemoryStore((state) => state.removeMemory);

  const [selected, setSelected] = useState<Date>(() => new Date());
  const [month, setMonth] = useState<Date>(() => new Date());
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated || !day || focus == null) return;
    const next = focusDateForDay(useMemoryStore.getState().memories, day);
    setSelected(next);
    setMonth(next);
    setDraft(null);
    setError("");
  }, [day, focus, hydrated]);

  const iso = toISODate(selected);
  const dayNumber = selected.getDate();

  const ranked = useMemo(
    () => memories.filter((memory) => dayOfMonth(memory.date) === dayNumber).sort(byLatestSave),
    [memories, dayNumber],
  );
  const latestId = ranked.length > 1 ? ranked[0]?.id : undefined;
  const exact = ranked.filter((memory) => memory.date === iso);
  const otherMonths = ranked.filter((memory) => memory.date !== iso);

  const memoryDates = useMemo(
    () => memories.map((memory) => parseISODate(memory.date)),
    [memories],
  );

  const showSampleHint =
    memories.some((memory) => memory.id === "seed-anniversary") &&
    memories.some((memory) => memory.id === "seed-birthday-15");

  const openMemory = (memory: Memory) => {
    const date = parseISODate(memory.date);
    setSelected(date);
    setMonth(date);
    setPendingDelete(null);
    void navigate({
      to: "/calendar",
      search: { day: date.getDate() },
      replace: true,
    });
  };

  const beginAdd = () => {
    setDraft(emptyDraft(iso));
    setError("");
    setPendingDelete(null);
  };

  const beginEdit = (memory: Memory) => {
    setDraft({
      id: memory.id,
      title: memory.title,
      date: memory.date,
      kind: memory.kind,
      note: memory.note,
    });
    setError("");
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setError("ใส่ชื่อรายการก่อนบันทึก");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) {
      setError("เลือกวันที่ให้ครบ");
      return;
    }
    const payload = {
      title: draft.title,
      date: draft.date,
      kind: draft.kind,
      note: draft.note,
    };
    if (draft.id) updateMemory(draft.id, payload);
    else addMemory(payload);
    const date = parseISODate(draft.date);
    setSelected(date);
    setMonth(date);
    setDraft(null);
    setError("");
    void navigate({
      to: "/calendar",
      search: { day: date.getDate() },
      replace: true,
    });
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="font-display text-2xl tracking-widest text-gold-deep">
          ÉTOILE
        </Link>
        <Link to="/" className="text-sm text-muted">
          กลับบ้านดาว
        </Link>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)]">
        <section className="order-2 border border-line bg-sheet p-4 lg:order-1 lg:p-6">
          <DayPicker
            mode="single"
            className="maison-cal"
            locale={th}
            weekStartsOn={0}
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              setSelected(date);
              setMonth(date);
              setDraft(null);
              setPendingDelete(null);
              void navigate({
                to: "/calendar",
                search: { day: date.getDate() },
                replace: true,
              });
            }}
            modifiers={{ memory: memoryDates }}
            modifiersClassNames={{ memory: "has-memory" }}
            formatters={{
              formatCaption: (captionMonth) =>
                `${format(captionMonth, "LLLL", { locale: th })} ${captionMonth.getFullYear() + 543}`,
            }}
            labels={{
              labelNext: () => "เดือนถัดไป",
              labelPrevious: () => "เดือนก่อนหน้า",
            }}
          />
          <p className="mt-3 text-center text-sm text-muted">จุดทองคือวันที่มีบันทึก</p>
        </section>

        <section className="order-1 lg:order-2">
          <div className="border border-line bg-sheet p-5 sm:p-7">
            <p className="text-sm tracking-widest text-gold">วันที่</p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <div>
                <p className="font-display text-7xl leading-none text-gold-deep">{dayNumber}</p>
                <h1 className="mt-2 text-lg">{formatThai(selected)}</h1>
              </div>
              <button
                type="button"
                onClick={beginAdd}
                className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-sm text-sheet"
              >
                <Plus className="size-4" aria-hidden="true" />
                เพิ่มบันทึก
              </button>
            </div>
            {showSampleHint ? (
              <p className="mt-4 border border-line bg-cream px-3 py-2 text-sm text-gold-deep">
                ลองกดเลข 15 บนดาว วันครบรอบที่บันทึกทีหลังจะขึ้นก่อนวันเกิดที่ตรงเลขเดียวกัน
                ตัวอย่างลบหรือแก้ได้
              </p>
            ) : null}
          </div>

          {draft ? (
            <form
              className="mt-4 border border-line bg-sheet p-5"
              onSubmit={(event) => {
                event.preventDefault();
                saveDraft();
              }}
            >
              <h2 className="font-display text-2xl text-gold-deep">
                {draft.id ? "แก้ไขบันทึก" : "บันทึกใหม่"}
              </h2>
              <label className="mt-4 block text-sm text-muted" htmlFor="memory-title">
                ชื่อรายการ
              </label>
              <input
                id="memory-title"
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                maxLength={80}
                className="mt-1 w-full border border-line bg-facade px-3 py-2 text-ink"
                placeholder="เช่น วันครบรอบแต่งงาน"
              />
              <fieldset className="mt-4">
                <legend className="text-sm text-muted">ประเภท</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(KIND_LABEL) as MemoryKind[]).map((kind) => {
                    const active = draft.kind === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDraft({ ...draft, kind })}
                        className={
                          "px-3 py-2 text-sm " +
                          (active ? "bg-ink text-sheet" : "border border-line bg-facade text-ink")
                        }
                      >
                        {KIND_LABEL[kind]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="mt-4 block text-sm text-muted" htmlFor="memory-date">
                วันที่
              </label>
              <input
                id="memory-date"
                type="date"
                value={draft.date}
                onChange={(event) => setDraft({ ...draft, date: event.target.value })}
                className="mt-1 w-full border border-line bg-facade px-3 py-2 text-ink"
              />
              <label className="mt-4 block text-sm text-muted" htmlFor="memory-note">
                รายละเอียด
              </label>
              <textarea
                id="memory-note"
                value={draft.note}
                onChange={(event) => setDraft({ ...draft, note: event.target.value })}
                maxLength={400}
                rows={3}
                className="mt-1 w-full border border-line bg-facade px-3 py-2 text-ink"
                placeholder="ความทรงจำของวันนี้"
              />
              {error ? <p className="mt-2 text-sm text-gold-deep">{error}</p> : null}
              <div className="mt-4 flex gap-2">
                <button type="submit" className="bg-ink px-4 py-2 text-sm text-sheet">
                  บันทึก
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(null);
                    setError("");
                  }}
                  className="border border-line px-4 py-2 text-sm"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          ) : null}

          <div className="mt-4 space-y-3">
            {exact.length === 0 && otherMonths.length === 0 ? (
              <p className="border border-dashed border-line bg-sheet px-5 py-8 text-center text-muted">
                ยังไม่มีบันทึกในวันที่ {dayNumber} — เพิ่มวันเกิด วันครบรอบ หรือวันสำคัญได้จากปุ่มด้านบน
              </p>
            ) : null}

            {exact.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                latest={memory.id === latestId}
                pendingDelete={pendingDelete === memory.id}
                onEdit={() => beginEdit(memory)}
                onAskDelete={() => setPendingDelete(memory.id)}
                onCancelDelete={() => setPendingDelete(null)}
                onDelete={() => {
                  removeMemory(memory.id);
                  setPendingDelete(null);
                }}
              />
            ))}

            {otherMonths.length > 0 ? (
              <div className="pt-2">
                <h2 className="text-sm text-muted">
                  เลข {dayNumber} ในเดือนอื่น · บันทึกล่าสุดขึ้นก่อน
                </h2>
                <div className="mt-3 space-y-3">
                  {otherMonths.map((memory) => (
                    <MemoryCard
                      key={memory.id}
                      memory={memory}
                      latest={memory.id === latestId}
                      pendingDelete={pendingDelete === memory.id}
                      onOpen={() => openMemory(memory)}
                      onEdit={() => beginEdit(memory)}
                      onAskDelete={() => setPendingDelete(memory.id)}
                      onCancelDelete={() => setPendingDelete(null)}
                      onDelete={() => {
                        removeMemory(memory.id);
                        setPendingDelete(null);
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

function MemoryCard({
  memory,
  latest,
  pendingDelete,
  onOpen,
  onEdit,
  onAskDelete,
  onCancelDelete,
  onDelete,
}: {
  memory: Memory;
  latest: boolean;
  pendingDelete: boolean;
  onOpen?: () => void;
  onEdit: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
}) {
  const Icon = KIND_ICON[memory.kind];
  const date = parseISODate(memory.date);
  return (
    <article className={"border bg-sheet p-4 " + (latest ? "border-gold" : "border-line")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {latest ? <p className="text-xs tracking-widest text-gold">บันทึกล่าสุด</p> : null}
          <h3 className="font-display text-2xl leading-tight text-ink">{memory.title}</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Icon className="size-4 text-gold-deep" aria-hidden="true" />
            {KIND_LABEL[memory.kind]} · {formatThai(date)}
          </p>
        </div>
        {onOpen ? (
          <button type="button" onClick={onOpen} className="shrink-0 text-sm text-gold-deep">
            เปิดวันนี้
          </button>
        ) : null}
      </div>
      {memory.note ? <p className="mt-3 text-ink">{memory.note}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 border border-line px-3 py-2 text-sm"
        >
          <Pencil className="size-4" aria-hidden="true" />
          แก้ไข
        </button>
        {pendingDelete ? (
          <>
            <button type="button" onClick={onDelete} className="bg-ink px-3 py-2 text-sm text-sheet">
              ยืนยันลบ
            </button>
            <button type="button" onClick={onCancelDelete} className="px-3 py-2 text-sm text-muted">
              ยกเลิก
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onAskDelete}
            className="inline-flex items-center gap-1 px-3 py-2 text-sm text-muted"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            ลบ
          </button>
        )}
      </div>
    </article>
  );
}
