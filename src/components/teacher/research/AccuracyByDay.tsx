import React, { useRef, useState } from "react";
import { TrendingUp } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { StatTile } from "@/components/ui/StatTile";
import { noteError } from "@/components/ui/styles";
import type { TimeSeriesDataPoint } from "@/lib/research/research-types";

const LINE = "#1B4DAA";
const time = (day: string) => Date.parse(`${day}T00:00:00Z`);
const written = (year: boolean) => { const f = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: year ? "numeric" : undefined, timeZone: "UTC" }); return (t: number) => f.format(t); };
const short = written(false), full = written(true);
const percent = (d: TimeSeriesDataPoint) => Math.round(d.accuracy * 100);
const answers = (n: number) => `${n.toLocaleString("en-US")} answer${n === 1 ? "" : "s"}`;
const people = (n: number) => `${n} learner${n === 1 ? "" : "s"}`;

/** The share of right answers on each day, as a line. The days sit at their real distance from each other. */
function DayChart({ days }: { days: TimeSeriesDataPoint[] }) {
  const plot = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number | null>(null);
  const first = time(days[0].date), span = time(days[days.length - 1].date) - first;
  const at = days.map((d) => ({ x: ((time(d.date) - first) / span) * 100, y: d.accuracy * 100 }));
  const last = days.length - 1;
  const steps = Math.min(4, Math.round(span / 86_400_000));
  const ticks = Array.from({ length: steps + 1 }, (_, i) => first + Math.round((span / 86_400_000 / steps) * i) * 86_400_000);
  const point = (e: React.PointerEvent) => {
    const box = plot.current!.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    setOn(at.reduce((best, p, i) => (Math.abs(p.x - x) < Math.abs(at[best].x - x) ? i : best), 0));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setOn((i) => Math.min(last, Math.max(0, (i ?? last + (step < 0 ? 1 : 0)) + step)));
  };
  const shown = on === null ? null : days[on];
  return (
    <div className="flex gap-2.5">
      <div aria-hidden="true" className="relative w-9 h-[190px] mt-7 shrink-0 text-[13px] text-slate-600 tabular-nums">
        {[0, 25, 50, 75, 100].map((t) => <span key={t} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${t}%` }}>{t}%</span>)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="relative mt-7 px-3">
          {[0, 25, 50, 75, 100].map((t) => <span key={t} aria-hidden="true" className={`absolute inset-x-0 border-t ${t === 0 ? "border-[#94A3B8]" : "border-[#E3E9F5]"}`} style={{ bottom: `${t}%` }} />)}
          <div
            ref={plot}
            role="group"
            tabIndex={0}
            aria-label={`Accuracy by day, from ${full(first)} (${percent(days[0])}%) to ${full(first + span)} (${percent(days[last])}%). Use the left and right arrow keys to read each day, or open the table below.`}
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={() => setOn(null)}
            onBlur={() => setOn(null)}
            onKeyDown={onKeyDown}
            className="relative h-[190px] rounded touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-tuklas-primary"
          >
            {on !== null && <span aria-hidden="true" className="absolute inset-y-0 w-px bg-slate-400" style={{ left: `${at[on].x}%` }} />}
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
              <polyline points={at.map((p) => `${p.x},${100 - p.y}`).join(" ")} fill="none" stroke={LINE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {at.map((p, i) => (days.length <= 45 || i === last || i === on) && (
              <span key={days[i].date} aria-hidden="true" className={`absolute rounded-full ring-2 ring-white -translate-x-1/2 translate-y-1/2 ${i === on ? "w-3.5 h-3.5" : "w-2.5 h-2.5"}`} style={{ left: `${p.x}%`, bottom: `${p.y}%`, backgroundColor: LINE }} />
            ))}
            {on === null && <span aria-hidden="true" className="absolute right-0 translate-x-2 mb-2.5 text-sm font-bold text-tuklas-topbar leading-none" style={{ bottom: `${at[last].y}%` }}>{percent(days[last])}%</span>}
            {shown && on !== null && (
              <div role="status" className={`absolute z-10 pointer-events-none rounded-lg border border-[#D9E2F5] bg-white shadow-card px-3 py-2 text-sm whitespace-nowrap ${at[on].x > 55 ? "-translate-x-full -ml-3" : "ml-3"} ${at[on].y > 50 ? "translate-y-full -mb-3" : "mb-3"}`} style={{ left: `${at[on].x}%`, bottom: `${at[on].y}%` }}>
                <span className="block text-base font-bold text-tuklas-topbar leading-tight">{percent(shown)}% right</span>
                <span className="block text-[13px] text-slate-600">{full(time(shown.date))}</span>
                <span className="block text-[13px] text-slate-600">{answers(shown.attemptCount)}, {people(shown.activeStudents)}</span>
              </div>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="relative h-5 mt-2 mx-3 text-[13px] text-slate-600">
          {ticks.map((t, i) => <span key={t} className={`absolute whitespace-nowrap ${i === 0 ? "-ml-3" : i === steps ? "-translate-x-full ml-3" : "-translate-x-1/2"} ${steps > 2 && i % 2 === 1 ? "max-sm:hidden" : ""}`} style={{ left: `${((t - first) / span) * 100}%` }}>{short(t)}</span>)}
        </div>
      </div>
    </div>
  );
}

/** How the share of right answers changed over the days on which learners answered questions. */
export function AccuracyByDay({ days }: { days: TimeSeriesDataPoint[] | null }) {
  const newest = days ? [...days].reverse() : [];
  return (
    <Panel icon={<TrendingUp />} title="Accuracy by Day" testId="accuracy-by-day">
      {!days ? (
        <p role="alert" className={noteError}>The days did not load. Please try again.</p>
      ) : days.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">No answers yet. The chart starts when learners answer questions.</p>
      ) : days.length === 1 ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
            <StatTile label={full(time(days[0].date))} value={`${percent(days[0])}%`}>of the answers are right</StatTile>
            <StatTile label="Answers" value={days[0].attemptCount.toLocaleString("en-US")}>on this day</StatTile>
            <StatTile className="max-lg:col-span-2" label="Learners" value={days[0].activeStudents}>who answered</StatTile>
          </div>
          <p className="mt-3 text-sm text-slate-600">There are answers on one day so far. A line chart appears here when there are two days or more.</p>
        </>
      ) : (
        <figure>
          <DayChart days={days} />
          <details className="mt-3 text-sm text-slate-700">
            <summary className="cursor-pointer w-fit mx-auto py-1 font-semibold text-tuklas-accent-blue hover:underline">Show as a table</summary>
            <div className="mt-2 max-h-80 overflow-auto">
              <table className="mx-auto text-sm">
                <thead><tr className="text-left text-slate-600 sticky top-0 bg-white"><th className="py-1 pr-6 font-semibold">Day</th><th className="py-1 pr-6 font-semibold">Accuracy</th><th className="py-1 pr-6 font-semibold">Answers</th><th className="py-1 font-semibold">Learners</th></tr></thead>
                <tbody className="tabular-nums">{newest.map((d) => <tr key={d.date} className="border-t border-[#E8EEFB]"><td className="py-1 pr-6 whitespace-nowrap">{full(time(d.date))}</td><td className="py-1 pr-6">{percent(d)}%</td><td className="py-1 pr-6">{d.attemptCount.toLocaleString("en-US")}</td><td className="py-1">{d.activeStudents}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </figure>
      )}
      {days && days.length > 0 && <p className="mt-3 text-[13px] text-slate-600">A day here starts at 8:00 a.m. Philippine time and ends at 7:59 a.m. the next day.</p>}
    </Panel>
  );
}
