import React from "react";
import { Flag, ArrowRight } from "lucide-react";
import type { RmaStudentFocusDTO } from "@/lib/dashboard/student-dashboard-types";

/**
 * Phase 52: where the learner starts, set from their class's Rapid Mathematics Assessment (RMA) results. It never shows the
 * learner's classification or score: only a short, encouraging note and the topics to start with.
 */
export function RmaStartingPointCard({ data, onOpenLesson }: { data: RmaStudentFocusDTO; onOpenLesson: (lessonId: string) => void }) {
  return (
    <div className="mb-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card space-y-3" data-testid="rma-starting-point">
      <div className="flex items-start gap-4">
        <img src="/images/where-you-start-clipboard.png" alt="" aria-hidden="true" className="w-20 h-auto shrink-0 object-contain" />
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Flag className="w-4 h-4 text-tuklas-primary" />
            <h2 className="text-base font-extrabold text-slate-900">Where you start</h2>
            <span className="text-[10px] font-bold text-white bg-tuklas-navy-btn rounded-full px-2 py-0.5">From your class's RMA</span>
          </div>
          <p className="text-sm text-slate-700" data-testid="rma-starting-message">{data.message}</p>
        </div>
      </div>
      {data.topics.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-600">Topics to start with</p>
          <ul className="space-y-2">
            {data.topics.map((t) => (
              <li key={t.competencyId} className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3" data-testid="rma-topic">
                <span className="font-bold">{t.code}</span> {t.statement}
                {t.lessons.length > 0 && (
                  <button type="button" onClick={() => onOpenLesson(t.lessons[0].id)} className="mt-2 flex w-fit items-center gap-1 text-white bg-tuklas-navy-btn hover:bg-tuklas-topbar rounded-lg px-3 py-1.5 font-bold">
                    Open: {t.lessons[0].title} <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
