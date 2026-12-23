import React, { useState } from "react";
import { Award, BookOpen, CircleCheck, History, Sparkles } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import type { TeacherActivityItemDTO } from "@/lib/teacher/teacher-types";

export interface TeacherActivityTimelineProps {
  activities: TeacherActivityItemDTO[];
}

const FIRST = 5;

const LOOK: Record<string, { icon: React.ReactNode; cls: string }> = {
  PRACTICE_SUBMITTED: { icon: <Award />, cls: "bg-[#FEF3C7] text-[#92400E]" },
  LESSON_PUBLISHED: { icon: <BookOpen />, cls: "bg-[#DDE9FE] text-tuklas-primary" },
  LESSON_COMPLETED: { icon: <CircleCheck />, cls: "bg-[#DCFCE7] text-[#15803D]" },
  MASTERY_IMPROVED: { icon: <CircleCheck />, cls: "bg-[#DCFCE7] text-[#15803D]" },
};

function timeAgo(iso: string): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "Recently";
  const s = Math.floor((Date.now() - then.getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`;
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** The latest events in the teacher's classes. */
export function TeacherActivityTimeline({ activities }: TeacherActivityTimelineProps) {
  const [all, setAll] = useState(false);
  return (
    <Panel icon={<History />} title="Recent Class Activity">
      {activities.length === 0 ? <p className="text-sm text-slate-600">Nothing has happened in your classes yet.</p> : (
        <ul className="divide-y divide-[#E8EEFB]">
          {(all ? activities : activities.slice(0, FIRST)).map((a) => {
            const look = LOOK[a.type] ?? { icon: <Sparkles />, cls: "bg-[#DDE9FE] text-tuklas-primary" };
            return (
              <li key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                <span aria-hidden="true" className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px] ${look.cls}`}>{look.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold text-tuklas-topbar">{a.title}</span><span className="text-[13px] text-slate-600 whitespace-nowrap">{timeAgo(a.timestamp)}</span></span>
                  <span className="block mt-0.5 text-sm text-slate-600 leading-snug line-clamp-2">{a.description}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {activities.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className="mt-3 py-1 text-sm font-semibold text-tuklas-accent-blue hover:underline">{all ? "Show fewer" : `Show all ${activities.length}`}</button>}
    </Panel>
  );
}
