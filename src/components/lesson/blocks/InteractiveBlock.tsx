import React, { useRef, useState } from "react";
import { Check, EllipsisVertical, Minus, Plus, Ruler } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { Switch } from "@/components/ui/Switch";
import { SectionHeading } from "../SectionHeading";

export interface InteractiveBlockProps {
  title?: string;
  content: string;
  metadata?: string;
  onComplete?: () => void;
  readOnly?: boolean;
}

const MIN = -6;
const MAX = 6;
const TICKS = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);
const HALVES = TICKS.slice(0, -1).map((n) => n + 0.5);
const AXIS = 124; // distance of the line from the top of the drawing, in pixels

const at = (n: number) => `${((n - MIN) / (MAX - MIN)) * 100}%`;
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const units = (n: number) => `${n} ${n === 1 ? "unit" : "units"}`;

const LOOK = {
  A: { dot: "bg-tuklas-primary", box: "border-tuklas-primary bg-[#E6EFFE] text-tuklas-primary", card: "bg-[#F1F6FF] border-[#C4D6F8]", step: "border-[#B9CBF3] text-tuklas-primary" },
  B: { dot: "bg-[#15803D]", box: "border-[#15803D] bg-[#E3F6E9] text-[#14632F]", card: "bg-[#F1FAF4] border-[#BFE3CB]", step: "border-[#A9D8B9] text-[#14632F]" },
};

export function InteractiveBlock({
  title,
  content,
  metadata,
  onComplete,
  readOnly = false,
}: InteractiveBlockProps) {
  const [valA, setValA] = useState<number>(-3);
  const [valB, setValB] = useState<number>(4);
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [grid, setGrid] = useState(true);
  const [parts, setParts] = useState(false);
  const lineRef = useRef<HTMLDivElement>(null);

  const handleSelectA = (n: number) => {
    setValA(n);
    if (!hasInteracted) {
      setHasInteracted(true);
      if (onComplete) onComplete();
    }
  };

  const handleSelectB = (n: number) => {
    setValB(n);
    if (!hasInteracted) {
      setHasInteracted(true);
      if (onComplete) onComplete();
    }
  };

  const together = compareMode && valA === valB;
  const close = compareMode && Math.abs(valA - valB) <= 2;

  const tickUnder = (clientX: number) => {
    const box = lineRef.current!.getBoundingClientRect();
    return Math.min(MAX, Math.max(MIN, Math.round(((clientX - box.left) / box.width) * (MAX - MIN)) + MIN));
  };

  /** A point that can be dragged, or moved with the arrow keys. */
  const point = (name: "A" | "B", value: number, select: (n: number) => void) => (
    <button
      type="button"
      role="slider"
      aria-label={`Point ${name}`}
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={value}
      onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const n = tickUnder(e.clientX);
        if (n !== value) select(n);
      }}
      onKeyDown={(e) => {
        const step = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : 0;
        if (!step) return;
        e.preventDefault();
        if (value + step >= MIN && value + step <= MAX) select(value + step);
      }}
      style={{ left: at(value), top: AXIS - 15 }}
      className={`absolute z-10 -translate-x-1/2 w-[32px] h-[32px] rounded-full text-white flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing touch-none transition-[left] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tuklas-accent-blue ${LOOK[name].dot}`}
    >
      <EllipsisVertical className="w-[18px] h-[18px]" />
    </button>
  );

  /** The label above a point. A phone shows only the letter and the number, so two labels fit side by side. */
  const callout = (name: "A" | "B", value: number, label: string, raised: boolean) => (
    <div aria-hidden="true" style={{ left: at(value), bottom: `calc(100% - ${AXIS - 26}px)` }} className="absolute -translate-x-1/2 transition-[left] duration-150 pointer-events-none">
      <span className={`block whitespace-nowrap rounded-lg border-[1.5px] px-2 sm:px-3 py-1.5 text-sm sm:text-[15px] font-semibold ${value <= MIN + 1 ? "sm:translate-x-[26%]" : value >= MAX - 1 ? "sm:-translate-x-[26%]" : ""} ${LOOK[name].box}`}>
        <span className="max-sm:hidden">{label.length > 1 ? "Points" : "Point"} </span>{label}: {signed(value)}
      </span>
      <span className={`block mx-auto w-[2px] ${raised ? "h-[50px]" : "h-[8px]"} ${LOOK[name].dot}`} />
    </div>
  );

  const facts = (name: "A" | "B", value: number, select: (n: number) => void) => (
    <div className={`rounded-xl border p-4 ${LOOK[name].card}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[15px] font-bold text-tuklas-topbar">Point {name}</h3>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={value <= MIN} onClick={() => select(value - 1)} aria-label={`Move point ${name} one unit to the left`} className={`w-9 h-9 rounded-lg bg-white border flex items-center justify-center disabled:opacity-40 ${LOOK[name].step}`}>
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-9 text-center text-base font-bold text-tuklas-topbar tabular-nums">{signed(value)}</span>
          <button type="button" disabled={value >= MAX} onClick={() => select(value + 1)} aria-label={`Move point ${name} one unit to the right`} className={`w-9 h-9 rounded-lg bg-white border flex items-center justify-center disabled:opacity-40 ${LOOK[name].step}`}>
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <dl className="mt-2.5 space-y-1 text-[15px] text-slate-700">
        <div><dt className="inline font-semibold">Classification: </dt><dd className="inline">{value > 0 ? "positive integer (greater than 0)" : value < 0 ? "negative integer (less than 0)" : "zero (neither positive nor negative)"}</dd></div>
        <div><dt className="inline font-semibold">Absolute value: </dt><dd className="inline">|{value < 0 ? `−${-value}` : value}| = {Math.abs(value)} (distance from 0)</dd></div>
        <div><dt className="inline font-semibold">Opposite: </dt><dd className="inline">{signed(-value)}</dd></div>
      </dl>
    </div>
  );

  const a = signed(valA);
  const b = signed(valB);
  const says = !compareMode
    ? `${a} is ${units(Math.abs(valA))} from 0, so its absolute value is ${Math.abs(valA)}.`
    : together
      ? `Points A and B are both at ${a}, so they are equal.`
      : `${a} is to the ${valA < valB ? "left" : "right"} of ${b} on the number line, so ${a} ${valA < valB ? "<" : ">"} ${b}.`;

  return (
    <div className="space-y-4">
      <SectionHeading
        icon={<Ruler />}
        title={title || "Interactive Number Line Tool"}
        action={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <Switch label="Grid View" checked={grid} onChange={setGrid} />
            <Switch label="Show Decimals & Fractions" checked={parts} onChange={setParts} />
            <Switch label="Compare A and B" checked={compareMode} onChange={setCompareMode} />
          </div>
        }
      />

      {content && (
        <div className="text-base">
          <MathText content={content} />
        </div>
      )}

      {/* The number line. With the in-between numbers it is too wide for a phone, so it then scrolls inside its own box. */}
      <div className="overflow-x-auto rounded-xl border border-[#E0E8F8]">
        <div className={`px-8 sm:px-9 ${parts ? "min-w-[560px]" : ""}`}>
          <div ref={lineRef} className="relative" style={{ height: AXIS + (parts ? 84 : 54) }}>
            {grid && (
              <div
                aria-hidden="true"
                className="absolute inset-0 border-r border-[#DCE5F8]"
                style={{ backgroundImage: "linear-gradient(to right, #DCE5F8 1px, transparent 1px), linear-gradient(to bottom, #EDF2FC 1px, transparent 1px)", backgroundSize: `calc(100% / ${MAX - MIN}) 100%, 100% 25px` }}
              />
            )}
            {/* line, arrows and ticks */}
            <div aria-hidden="true" className="absolute -inset-x-6 h-[2px] bg-[#33436B]" style={{ top: AXIS }} />
            <svg aria-hidden="true" viewBox="0 0 10 16" className="absolute -left-[27px] w-2.5 h-4 text-[#33436B]" style={{ top: AXIS - 7 }}><path d="M9 1 2 8l7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <svg aria-hidden="true" viewBox="0 0 10 16" className="absolute -right-[27px] w-2.5 h-4 text-[#33436B]" style={{ top: AXIS - 7 }}><path d="m1 1 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {parts && HALVES.map((n) => (
              <React.Fragment key={n}>
                <span aria-hidden="true" className="absolute -translate-x-1/2 w-[2px] h-3.5 bg-[#A3B1CF]" style={{ left: at(n), top: AXIS - 6 }} />
                <span className="absolute -translate-x-1/2 text-center text-[11px] leading-[14px] text-slate-600 tabular-nums" style={{ left: at(n), top: AXIS + 48 }}>
                  {signed(n).replace("+", "")}
                  <span className="block font-semibold">{signed(n * 2).replace("+", "")}/2</span>
                </span>
              </React.Fragment>
            ))}
            {TICKS.map((n) => {
              const chosen = n === valA ? "A" : compareMode && n === valB ? "B" : null;
              return (
                <React.Fragment key={n}>
                  <span aria-hidden="true" className={`absolute -translate-x-1/2 bg-[#33436B] ${n === 0 ? "w-[3px] h-6" : "w-[2px] h-[18px]"}`} style={{ left: at(n), top: AXIS - (n === 0 ? 11 : 8) }} />
                  <button
                    type="button"
                    onClick={() => (compareMode && valA !== n ? handleSelectB(n) : handleSelectA(n))}
                    aria-label={`${signed(n)}: put point ${compareMode && valA !== n ? "B" : "A"} here`}
                    style={{ left: at(n), top: AXIS + 16 }}
                    className={`absolute -translate-x-1/2 min-w-[22px] sm:min-w-[32px] h-8 rounded-lg text-xs sm:text-[15px] tabular-nums hover:bg-[#E1EBFE] ${chosen ? `font-bold ${chosen === "A" ? "text-tuklas-primary" : "text-[#14632F]"}` : "font-medium text-tuklas-topbar"}`}
                  >
                    {signed(n)}
                  </button>
                </React.Fragment>
              );
            })}
            {/* points and their labels */}
            {compareMode && callout("B", valB, together ? "A and B" : "B", close && !together)}
            {!together && callout("A", valA, "A", false)}
            {point("A", valA, handleSelectA)}
            {compareMode && point("B", valB, handleSelectB)}
          </div>
        </div>
      </div>

      <p role="status" className="flex items-start gap-3 rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-4 py-3 text-[15px] sm:text-base text-tuklas-topbar">
        <Check aria-hidden="true" className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
        {says}
      </p>

      <div className="grid sm:grid-cols-2 gap-3">
        {facts("A", valA, handleSelectA)}
        {compareMode && facts("B", valB, handleSelectB)}
      </div>
    </div>
  );
}
