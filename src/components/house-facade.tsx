import { useRef, useState } from "react";
import facadeUrl from "@/assets/facade.jpg";
import { savePortraitFile, usePortraitStore } from "@/lib/portrait";

type StarDay = {
  day: number;
  x: number;
  y: number;
  r: number;
};

/** Hotspots traced on the facade artwork (2256×1959). */
const STAR_DAYS: StarDay[] = [
  { day: 18, x: 1126, y: 638, r: 46 },
  { day: 20, x: 1131, y: 772, r: 46 },
  { day: 6, x: 1128, y: 983, r: 46 },
  { day: 26, x: 600, y: 1123, r: 46 },
  { day: 11, x: 774, y: 1104, r: 42 },
  { day: 1, x: 987, y: 1100, r: 40 },
  { day: 9, x: 1261, y: 1105, r: 40 },
  { day: 12, x: 1475, y: 1102, r: 42 },
  { day: 19, x: 1652, y: 1132, r: 46 },
  { day: 2, x: 774, y: 1208, r: 40 },
  { day: 30, x: 929, y: 1209, r: 42 },
  { day: 27, x: 1335, y: 1208, r: 42 },
  { day: 25, x: 1472, y: 1204, r: 42 },
  { day: 5, x: 761, y: 1277, r: 30 },
  { day: 17, x: 831, y: 1300, r: 32 },
  { day: 14, x: 927, y: 1310, r: 40 },
  { day: 23, x: 1325, y: 1307, r: 40 },
  { day: 28, x: 1424, y: 1300, r: 38 },
  { day: 16, x: 1488, y: 1282, r: 28 },
  { day: 8, x: 917, y: 1400, r: 40 },
  { day: 4, x: 1324, y: 1402, r: 40 },
  { day: 21, x: 918, y: 1484, r: 42 },
  { day: 24, x: 1337, y: 1482, r: 42 },
  { day: 13, x: 1189, y: 1526, r: 36 },
  { day: 22, x: 837, y: 1616, r: 42 },
  { day: 31, x: 960, y: 1617, r: 42 },
  { day: 3, x: 1126, y: 1603, r: 42 },
  { day: 15, x: 1288, y: 1618, r: 42 },
  { day: 7, x: 1417, y: 1621, r: 40 },
  { day: 29, x: 824, y: 1748, r: 46 },
  { day: 10, x: 1391, y: 1750, r: 46 },
];

type HouseFacadeProps = {
  counts: Map<number, number>;
  onPick: (day: number) => void;
  onOpenJournal: () => void;
};

const PORTRAIT = { cx: 1132, cy: 1296, rx: 126, ry: 168 };
const ART = { width: 2256, height: 1959 };

export function PortraitControls() {
  const inputRef = useRef<HTMLInputElement>(null);
  const portrait = usePortraitStore((state) => state.portrait);
  const setPortrait = usePortraitStore((state) => state.setPortrait);

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void savePortraitFile(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="border border-gold bg-sheet px-4 py-2 text-sm text-gold-deep"
      >
        เปลี่ยนรูป
      </button>
      {portrait ? (
        <button
          type="button"
          onClick={() => setPortrait(null)}
          className="px-3 py-2 text-sm text-muted"
        >
          ใช้รูปเดิม
        </button>
      ) : null}
    </div>
  );
}

export function HouseFacade({ counts, onPick, onOpenJournal }: HouseFacadeProps) {
  const portrait = usePortraitStore((state) => state.portrait);
  const error = usePortraitStore((state) => state.error);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const takeFile = (file: File | undefined) => {
    if (!file) return;
    void savePortraitFile(file);
  };

  return (
    <div>
      <div className="relative mx-auto w-full max-w-6xl">
        <img
          src={facadeUrl}
          alt="หน้าบ้านฝรั่งเศส ประตูโค้งสีทอง และดาวปฏิทินตรงกลาง"
          className="block h-auto w-full"
          width={ART.width}
          height={ART.height}
          draggable={false}
        />
        <svg
          viewBox={`0 0 ${ART.width} ${ART.height}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {portrait ? (
            <g clipPath="url(#portrait-clip)">
              <ellipse
                cx={PORTRAIT.cx}
                cy={PORTRAIT.cy}
                rx={PORTRAIT.rx}
                ry={PORTRAIT.ry}
                className="fill-sheet"
              />
              <image
                href={portrait}
                x={PORTRAIT.cx - PORTRAIT.rx}
                y={PORTRAIT.cy - PORTRAIT.ry}
                width={PORTRAIT.rx * 2}
                height={PORTRAIT.ry * 2}
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
          ) : null}
          <defs>
            <clipPath id="portrait-clip">
              <ellipse cx={PORTRAIT.cx} cy={PORTRAIT.cy} rx={PORTRAIT.rx} ry={PORTRAIT.ry} />
            </clipPath>
          </defs>
        </svg>
        <svg
          viewBox={`0 0 ${ART.width} ${ART.height}`}
          className="absolute inset-0 h-full w-full"
          role="group"
          aria-label="ตัวเลขวันที่บนดาว"
        >
          {STAR_DAYS.map((cell) => {
            const count = counts.get(cell.day) ?? 0;
            const label =
              count > 0
                ? `วันที่ ${cell.day} มีบันทึก ${count} รายการ เปิดบันทึกล่าสุดก่อน`
                : `วันที่ ${cell.day}`;
            return (
              <g
                key={cell.day}
                role="button"
                tabIndex={0}
                className="star-btn"
                aria-label={label}
                onClick={() => onPick(cell.day)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPick(cell.day);
                  }
                }}
              >
                <circle className="star-hit" cx={cell.x} cy={cell.y} r={cell.r} />
                {count > 0 ? (
                  <circle className="star-ring" cx={cell.x} cy={cell.y} r={cell.r - 2} />
                ) : null}
              </g>
            );
          })}
          <g
            role="button"
            tabIndex={0}
            className="star-btn"
            aria-label="เปิดสมุดปฏิทินทั้งหมด"
            onClick={onOpenJournal}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpenJournal();
              }
            }}
          >
            <circle className="star-hit" cx={1096} cy={1526} r={34} />
          </g>
          <g
            role="button"
            tabIndex={0}
            className="star-btn"
            aria-label="เปลี่ยนรูปตรงกลาง คลิกเพื่ออัปโหลด หรือลากรูปมาวาง"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "copy";
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setDragOver(false);
              const file = Array.from(event.dataTransfer.files).find((item) =>
                item.type.startsWith("image/"),
              );
              takeFile(file ?? event.dataTransfer.files[0]);
            }}
          >
            <ellipse
              className={dragOver ? "portrait-target is-over" : "portrait-target"}
              cx={PORTRAIT.cx}
              cy={PORTRAIT.cy}
              rx={PORTRAIT.rx}
              ry={PORTRAIT.ry}
            />
            {dragOver ? (
              <text
                x={PORTRAIT.cx}
                y={PORTRAIT.cy}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-sheet text-2xl"
              >
                วางรูปที่นี่
              </text>
            ) : null}
          </g>
        </svg>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            takeFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      {error ? <p className="mt-2 text-center text-sm text-gold-deep">{error}</p> : null}
    </div>
  );
}

export const STAR_DAY_NUMBERS = STAR_DAYS.map((cell) => cell.day);
