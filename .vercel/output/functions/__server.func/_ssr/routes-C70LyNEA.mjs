import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime, b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as dayNumbersWithMemories, u as useMemoryStore } from "./router-B4YQdX84.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C70LyNEA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var facade_default = "/assets/facade-DGmXQxOb.jpg";
/** Hotspots traced on the facade artwork (2256×1959). */
var STAR_DAYS = [
	{
		day: 18,
		x: 1126,
		y: 638,
		r: 46
	},
	{
		day: 20,
		x: 1131,
		y: 772,
		r: 46
	},
	{
		day: 6,
		x: 1128,
		y: 983,
		r: 46
	},
	{
		day: 26,
		x: 600,
		y: 1123,
		r: 46
	},
	{
		day: 11,
		x: 774,
		y: 1104,
		r: 42
	},
	{
		day: 1,
		x: 987,
		y: 1100,
		r: 40
	},
	{
		day: 9,
		x: 1261,
		y: 1105,
		r: 40
	},
	{
		day: 12,
		x: 1475,
		y: 1102,
		r: 42
	},
	{
		day: 19,
		x: 1652,
		y: 1132,
		r: 46
	},
	{
		day: 2,
		x: 774,
		y: 1208,
		r: 40
	},
	{
		day: 30,
		x: 929,
		y: 1209,
		r: 42
	},
	{
		day: 27,
		x: 1335,
		y: 1208,
		r: 42
	},
	{
		day: 25,
		x: 1472,
		y: 1204,
		r: 42
	},
	{
		day: 5,
		x: 761,
		y: 1277,
		r: 30
	},
	{
		day: 17,
		x: 831,
		y: 1300,
		r: 32
	},
	{
		day: 14,
		x: 927,
		y: 1310,
		r: 40
	},
	{
		day: 23,
		x: 1325,
		y: 1307,
		r: 40
	},
	{
		day: 28,
		x: 1424,
		y: 1300,
		r: 38
	},
	{
		day: 16,
		x: 1488,
		y: 1282,
		r: 28
	},
	{
		day: 8,
		x: 917,
		y: 1400,
		r: 40
	},
	{
		day: 4,
		x: 1324,
		y: 1402,
		r: 40
	},
	{
		day: 21,
		x: 918,
		y: 1484,
		r: 42
	},
	{
		day: 24,
		x: 1337,
		y: 1482,
		r: 42
	},
	{
		day: 13,
		x: 1189,
		y: 1526,
		r: 36
	},
	{
		day: 22,
		x: 837,
		y: 1616,
		r: 42
	},
	{
		day: 31,
		x: 960,
		y: 1617,
		r: 42
	},
	{
		day: 3,
		x: 1126,
		y: 1603,
		r: 42
	},
	{
		day: 15,
		x: 1288,
		y: 1618,
		r: 42
	},
	{
		day: 7,
		x: 1417,
		y: 1621,
		r: 40
	},
	{
		day: 29,
		x: 824,
		y: 1748,
		r: 46
	},
	{
		day: 10,
		x: 1391,
		y: 1750,
		r: 46
	}
];
function HouseFacade({ counts, onPick, onOpenJournal }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative mx-auto w-full max-w-6xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: facade_default,
			alt: "หน้าบ้านฝรั่งเศส ประตูโค้งสีทอง และดาวปฏิทินตรงกลาง",
			className: "block h-auto w-full",
			width: 2256,
			height: 1959,
			draggable: false
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 2256 1959",
			className: "absolute inset-0 h-full w-full",
			role: "group",
			"aria-label": "ตัวเลขวันที่บนดาว",
			children: [STAR_DAYS.map((cell) => {
				const count = counts.get(cell.day) ?? 0;
				const label = count > 0 ? `วันที่ ${cell.day} มีบันทึก ${count} รายการ เปิดบันทึกล่าสุดก่อน` : `วันที่ ${cell.day}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					role: "button",
					tabIndex: 0,
					className: "star-btn",
					"aria-label": label,
					onClick: () => onPick(cell.day),
					onKeyDown: (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onPick(cell.day);
						}
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						className: "star-hit",
						cx: cell.x,
						cy: cell.y,
						r: cell.r
					}), count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						className: "star-ring",
						cx: cell.x,
						cy: cell.y,
						r: cell.r - 2
					}) : null]
				}, cell.day);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				role: "button",
				tabIndex: 0,
				className: "star-btn",
				"aria-label": "เปิดสมุดปฏิทินทั้งหมด",
				onClick: onOpenJournal,
				onKeyDown: (event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						onOpenJournal();
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					className: "star-hit",
					cx: 1096,
					cy: 1526,
					r: 34
				})
			})]
		})]
	});
}
var STAR_DAY_NUMBERS = STAR_DAYS.map((cell) => cell.day);
function Home() {
	const navigate = useNavigate();
	const memories = useMemoryStore((state) => state.memories);
	const counts = (0, import_react.useMemo)(() => dayNumbersWithMemories(memories), [memories]);
	const openDay = (day) => {
		navigate({
			to: "/calendar",
			search: {
				day,
				focus: Date.now()
			}
		});
	};
	const openJournal = () => {
		navigate({
			to: "/calendar",
			search: {}
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-facade text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex w-full max-w-6xl items-end justify-between gap-4 px-4 py-4 sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-3xl leading-none tracking-widest text-gold-deep",
					children: "ÉTOILE"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "บ้านดาว · แตะเลขเพื่อเปิดวันนั้น"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: openJournal,
					className: "shrink-0 border border-gold bg-sheet px-4 py-2 text-sm text-gold-deep",
					children: "สมุดปฏิทิน"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseFacade, {
				counts,
				onPick: openDay,
				onOpenJournal: openJournal
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto mt-3 max-w-6xl px-4 text-center text-sm text-muted sm:px-6",
				children: "วงทองคือวันที่มีบันทึก ถ้าเลขเดียวกันคนละเดือน จะเปิดบันทึกล่าสุดก่อนเสมอ"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "mx-auto mt-4 w-full max-w-lg px-4 pb-10 md:hidden",
				"aria-label": "เลือกวันที่",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-center text-sm text-muted",
					children: "หรือเลือกวันที่"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 gap-2",
					children: STAR_DAY_NUMBERS.slice().sort((a, b) => a - b).map((day) => {
						const count = counts.get(day) ?? 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => openDay(day),
							className: "flex h-11 items-center justify-center font-display text-xl " + (count > 0 ? "bg-cream text-gold-deep ring-1 ring-gold" : "bg-sheet text-ink ring-1 ring-line"),
							"aria-label": count > 0 ? `วันที่ ${day} มีบันทึก ${count} รายการ` : `วันที่ ${day}`,
							children: day
						}, day);
					})
				})]
			})
		]
	});
}
//#endregion
export { Home as component };
