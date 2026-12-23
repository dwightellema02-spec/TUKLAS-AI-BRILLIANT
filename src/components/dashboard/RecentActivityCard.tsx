import React, { useState } from "react";
import { Check, History, Play, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { whenText } from "@/lib/dashboard/day-streak";
import type { RecentActivityItemDTO } from "@/lib/dashboard/student-dashboard-types";

const FIRST = 3;

function ActivityIcon({ act }: { act: RecentActivityItemDTO }) {
  const dot = "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white";
  if (act.type === "LESSON_COMPLETED" || (act.type === "PRACTICE_SESSION" && act.statusBadge === "COMPLETED" && (act.accuracy ?? 0) >= 85))
    return <span aria-hidden="true" className={`${dot} bg-[#FEF3C7] text-amber-500!`}><Trophy className="w-[18px] h-[18px]" /></span>;
  if (act.type === "AI_TUTOR_SESSION") return <span aria-hidden="true" className={`${dot} bg-tuklas-primary`}><Sparkles className="w-4 h-4" /></span>;
  if (act.isCorrect === false) return <span aria-hidden="true" className={`${dot} bg-[#F0A02C]`}><RotateCcw className="w-4 h-4" /></span>;
  if (act.isCorrect === true || act.statusBadge === "COMPLETED") return <span aria-hidden="true" className={`${dot} bg-[#4DB06A]`}><Check className="w-[18px] h-[18px]" strokeWidth={3} /></span>;
  return <span aria-hidden="true" className={`${dot} bg-tuklas-accent-blue`}><Play className="w-4 h-4 fill-current" /></span>;
}

/** "Recent Activity": the latest three, and all of them after "See All". */
export function RecentActivityCard({ activities, onNavigateItem, onOpenHistory }: { activities: RecentActivityItemDTO[]; onNavigateItem: (url: string) => void; onOpenHistory: () => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? activities : activities.slice(0, FIRST);
  return (
    <Panel
      icon={<History />}
      title="Recent Activity"
      className="h-full"
      action={
        activities.length > FIRST ? (
          <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="text-sm font-semibold text-tuklas-accent-blue hover:underline whitespace-nowrap py-1">
            {all ? "Show Less" : <>See All <span aria-hidden="true">→</span></>}
          </button>
        ) : undefined
      }
    >
      {activities.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center leading-relaxed">Nothing yet. Open a lesson or answer a practice question and it will show here.</p>
      ) : (
        <ul className="divide-y divide-[#EDF1FB] -mt-1">
          {shown.map((act) => {
            const body = (
              <>
                <ActivityIcon act={act} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-tuklas-topbar leading-snug truncate" title={act.title}>{act.title}</span>
                  <span className="block text-xs text-slate-500 truncate">{whenText(act.timestamp)}{act.score ? ` • ${act.score}` : ""}</span>
                </span>
              </>
            );
            return (
              <li key={act.id}>
                {act.url ? (
                  <button type="button" onClick={() => onNavigateItem(act.url!)} title={act.description} className="w-full flex items-center gap-3 py-2 text-left rounded-lg hover:bg-[#F5F8FF]">{body}</button>
                ) : (
                  <div className="flex items-center gap-3 py-2" title={act.description}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {all && (
        <button type="button" onClick={onOpenHistory} className="mt-2 text-sm font-semibold text-tuklas-accent-blue hover:underline">
          Practice history <span aria-hidden="true">→</span>
        </button>
      )}
    </Panel>
  );
}
