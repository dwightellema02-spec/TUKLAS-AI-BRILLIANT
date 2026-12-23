import React from "react";
import { BarChart3, Check, Star, Trophy } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { MASTERY_STYLE, overallMastery } from "@/lib/mastery/mastery-style";
import type { ProgressSummaryDTO, UnitProgressDTO } from "@/lib/dashboard/student-dashboard-types";

/** Circular progress used on the dashboard. */
export function ProgressRing({ percent, size = 124, stroke = 13, label }: { percent: number; size?: number; stroke?: number; label: string }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="tuklas-ring" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#1569F3" />
            <stop offset="1" stopColor="#1B4DAA" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#D3DFF9" strokeWidth={stroke} />
        {value > 0 && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#tuklas-ring)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        )}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-[28px] font-bold text-tuklas-topbar leading-none">
        {value}%
        <span className="mt-1 text-[10px] font-medium text-slate-500 lg:hidden">Overall Progress</span>
      </span>
    </div>
  );
}

export function YourProgressCard({ unit, summary, streak }: { unit: UnitProgressDTO; summary: ProgressSummaryDTO; streak: number | null}) {
  const level = overallMastery(summary.skills.map((s) => s.status));
  const style = MASTERY_STYLE[level];
  const row = "flex items-center justify-between gap-2 py-2 text-sm text-slate-800";
  return (
    <Panel icon={<BarChart3 />} title="Your Progress" id="my-progress" className="h-full flex flex-col" bodyClassName="flex-1 flex items-center">
      <div className="w-full flex items-center gap-4 xl:gap-5">
        <ProgressRing percent={unit.progressPercentage} label="Lessons completed in this unit" />
        <dl className="flex-1 min-w-0 divide-y divide-[#EDF1FB]">
          <div className={row}>
            <dt className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#5BB974] text-white flex items-center justify-center shrink-0"><Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} /></span>Lessons Completed</dt>
            <dd className="font-semibold text-tuklas-topbar whitespace-nowrap">{summary.completedLessonsCount} / {summary.totalLessonsCount}</dd>
          </div>
          <div className={row} title="The level that most of the skills you have started are at">
            <dt className="flex items-center gap-2"><Star aria-hidden="true" className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />Mastery Level</dt>
            <dd className={`px-2.5 py-0.5 rounded-full text-[13px] font-semibold whitespace-nowrap ${style.pill}`}>{style.label}</dd>
          </div>
          <div className={row} title="Days in a row with a lesson, checkpoint or practice">
            <dt className="flex items-center gap-2"><Trophy aria-hidden="true" className="w-5 h-5 text-amber-500 shrink-0" />Current Streak</dt>
            <dd className="font-semibold text-tuklas-topbar whitespace-nowrap">{streak === null ? "…" : `${streak} ${streak === 1 ? "Day" : "Days"}`}</dd>
          </div>
        </dl>
      </div>
    </Panel>
  );
}
