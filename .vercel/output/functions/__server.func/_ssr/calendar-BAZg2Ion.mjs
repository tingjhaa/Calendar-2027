import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime, b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Pencil, i as Plus, n as Trash2, o as Heart, r as Star, s as Cake } from "../_libs/lucide-react.mjs";
import { c as parseISODate, i as byLatestSave, l as toISODate, n as Route, o as dayOfMonth, r as KIND_LABEL, s as focusDateForDay, u as useMemoryStore } from "./router-B4YQdX84.mjs";
import { t as th, u as format } from "../_libs/date-fns.mjs";
import { t as DayPicker } from "../_libs/react-day-picker.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/calendar-BAZg2Ion.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KIND_ICON = {
	birthday: Cake,
	anniversary: Heart,
	milestone: Star
};
function emptyDraft(date) {
	return {
		title: "",
		date,
		kind: "milestone",
		note: ""
	};
}
function formatThai(date) {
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
	const [selected, setSelected] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const [month, setMonth] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!hydrated || !day || focus == null) return;
		const next = focusDateForDay(useMemoryStore.getState().memories, day);
		setSelected(next);
		setMonth(next);
		setDraft(null);
		setError("");
	}, [
		day,
		focus,
		hydrated
	]);
	const iso = toISODate(selected);
	const dayNumber = selected.getDate();
	const ranked = (0, import_react.useMemo)(() => memories.filter((memory) => dayOfMonth(memory.date) === dayNumber).sort(byLatestSave), [memories, dayNumber]);
	const latestId = ranked.length > 1 ? ranked[0]?.id : void 0;
	const exact = ranked.filter((memory) => memory.date === iso);
	const otherMonths = ranked.filter((memory) => memory.date !== iso);
	const memoryDates = (0, import_react.useMemo)(() => memories.map((memory) => parseISODate(memory.date)), [memories]);
	const showSampleHint = memories.some((memory) => memory.id === "seed-anniversary") && memories.some((memory) => memory.id === "seed-birthday-15");
	const openMemory = (memory) => {
		const date = parseISODate(memory.date);
		setSelected(date);
		setMonth(date);
		setPendingDelete(null);
		navigate({
			to: "/calendar",
			search: { day: date.getDate() },
			replace: true
		});
	};
	const beginAdd = () => {
		setDraft(emptyDraft(iso));
		setError("");
		setPendingDelete(null);
	};
	const beginEdit = (memory) => {
		setDraft({
			id: memory.id,
			title: memory.title,
			date: memory.date,
			kind: memory.kind,
			note: memory.note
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
			note: draft.note
		};
		if (draft.id) updateMemory(draft.id, payload);
		else addMemory(payload);
		const date = parseISODate(draft.date);
		setSelected(date);
		setMonth(date);
		setDraft(null);
		setError("");
		navigate({
			to: "/calendar",
			search: { day: date.getDate() },
			replace: true
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "font-display text-2xl tracking-widest text-gold-deep",
				children: "ÉTOILE"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "text-sm text-muted",
				children: "กลับบ้านดาว"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid w-full max-w-6xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "order-2 border border-line bg-sheet p-4 lg:order-1 lg:p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayPicker, {
					mode: "single",
					className: "maison-cal",
					locale: th,
					weekStartsOn: 0,
					month,
					onMonthChange: setMonth,
					selected,
					onSelect: (date) => {
						if (!date) return;
						setSelected(date);
						setMonth(date);
						setDraft(null);
						setPendingDelete(null);
						navigate({
							to: "/calendar",
							search: { day: date.getDate() },
							replace: true
						});
					},
					modifiers: { memory: memoryDates },
					modifiersClassNames: { memory: "has-memory" },
					labels: {
						labelNext: () => "เดือนถัดไป",
						labelPrevious: () => "เดือนก่อนหน้า"
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-center text-sm text-muted",
					children: "จุดทองคือวันที่มีบันทึก"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "order-1 lg:order-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border border-line bg-sheet p-5 sm:p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm tracking-widest text-gold",
								children: "วันที่"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex items-end justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-7xl leading-none text-gold-deep",
									children: dayNumber
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-2 text-lg",
									children: formatThai(selected)
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: beginAdd,
									className: "inline-flex items-center gap-2 bg-ink px-4 py-2 text-sm text-sheet",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "size-4",
										"aria-hidden": "true"
									}), "เพิ่มบันทึก"]
								})]
							}),
							showSampleHint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 border border-line bg-cream px-3 py-2 text-sm text-gold-deep",
								children: "ลองกดเลข 15 บนดาว วันครบรอบที่บันทึกทีหลังจะขึ้นก่อนวันเกิดที่ตรงเลขเดียวกัน ตัวอย่างลบหรือแก้ได้"
							}) : null
						]
					}),
					draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 border border-line bg-sheet p-5",
						onSubmit: (event) => {
							event.preventDefault();
							saveDraft();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl text-gold-deep",
								children: draft.id ? "แก้ไขบันทึก" : "บันทึกใหม่"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-4 block text-sm text-muted",
								htmlFor: "memory-title",
								children: "ชื่อรายการ"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "memory-title",
								value: draft.title,
								onChange: (event) => setDraft({
									...draft,
									title: event.target.value
								}),
								maxLength: 80,
								className: "mt-1 w-full border border-line bg-facade px-3 py-2 text-ink",
								placeholder: "เช่น วันครบรอบแต่งงาน"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
								className: "mt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
									className: "text-sm text-muted",
									children: "ประเภท"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex flex-wrap gap-2",
									children: Object.keys(KIND_LABEL).map((kind) => {
										const active = draft.kind === kind;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-pressed": active,
											onClick: () => setDraft({
												...draft,
												kind
											}),
											className: "px-3 py-2 text-sm " + (active ? "bg-ink text-sheet" : "border border-line bg-facade text-ink"),
											children: KIND_LABEL[kind]
										}, kind);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-4 block text-sm text-muted",
								htmlFor: "memory-date",
								children: "วันที่"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "memory-date",
								type: "date",
								value: draft.date,
								onChange: (event) => setDraft({
									...draft,
									date: event.target.value
								}),
								className: "mt-1 w-full border border-line bg-facade px-3 py-2 text-ink"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-4 block text-sm text-muted",
								htmlFor: "memory-note",
								children: "รายละเอียด"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "memory-note",
								value: draft.note,
								onChange: (event) => setDraft({
									...draft,
									note: event.target.value
								}),
								maxLength: 400,
								rows: 3,
								className: "mt-1 w-full border border-line bg-facade px-3 py-2 text-ink",
								placeholder: "ความทรงจำของวันนี้"
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-gold-deep",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "bg-ink px-4 py-2 text-sm text-sheet",
									children: "บันทึก"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setDraft(null);
										setError("");
									},
									className: "border border-line px-4 py-2 text-sm",
									children: "ยกเลิก"
								})]
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3",
						children: [
							exact.length === 0 && otherMonths.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "border border-dashed border-line bg-sheet px-5 py-8 text-center text-muted",
								children: [
									"ยังไม่มีบันทึกในวันที่ ",
									dayNumber,
									" — เพิ่มวันเกิด วันครบรอบ หรือวันสำคัญได้จากปุ่มด้านบน"
								]
							}) : null,
							exact.map((memory) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemoryCard, {
								memory,
								latest: memory.id === latestId,
								pendingDelete: pendingDelete === memory.id,
								onEdit: () => beginEdit(memory),
								onAskDelete: () => setPendingDelete(memory.id),
								onCancelDelete: () => setPendingDelete(null),
								onDelete: () => {
									removeMemory(memory.id);
									setPendingDelete(null);
								}
							}, memory.id)),
							otherMonths.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-sm text-muted",
									children: [
										"เลข ",
										dayNumber,
										" ในเดือนอื่น · บันทึกล่าสุดขึ้นก่อน"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 space-y-3",
									children: otherMonths.map((memory) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemoryCard, {
										memory,
										latest: memory.id === latestId,
										pendingDelete: pendingDelete === memory.id,
										onOpen: () => openMemory(memory),
										onEdit: () => beginEdit(memory),
										onAskDelete: () => setPendingDelete(memory.id),
										onCancelDelete: () => setPendingDelete(null),
										onDelete: () => {
											removeMemory(memory.id);
											setPendingDelete(null);
										}
									}, memory.id))
								})]
							}) : null
						]
					})
				]
			})]
		})]
	});
}
function MemoryCard({ memory, latest, pendingDelete, onOpen, onEdit, onAskDelete, onCancelDelete, onDelete }) {
	const Icon = KIND_ICON[memory.kind];
	const date = parseISODate(memory.date);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "border bg-sheet p-4 " + (latest ? "border-gold" : "border-line"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-widest text-gold",
						children: "บันทึกล่าสุด"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-2xl leading-tight text-ink",
						children: memory.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 flex items-center gap-2 text-sm text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4 text-gold-deep",
								"aria-hidden": "true"
							}),
							KIND_LABEL[memory.kind],
							" · ",
							formatThai(date)
						]
					})
				] }), onOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onOpen,
					className: "shrink-0 text-sm text-gold-deep",
					children: "เปิดวันนี้"
				}) : null]
			}),
			memory.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-ink",
				children: memory.note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onEdit,
					className: "inline-flex items-center gap-1 border border-line px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
						className: "size-4",
						"aria-hidden": "true"
					}), "แก้ไข"]
				}), pendingDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onDelete,
					className: "bg-ink px-3 py-2 text-sm text-sheet",
					children: "ยืนยันลบ"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onCancelDelete,
					className: "px-3 py-2 text-sm text-muted",
					children: "ยกเลิก"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onAskDelete,
					className: "inline-flex items-center gap-1 px-3 py-2 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "size-4",
						"aria-hidden": "true"
					}), "ลบ"]
				})]
			})
		]
	});
}
//#endregion
export { CalendarPage as component };
