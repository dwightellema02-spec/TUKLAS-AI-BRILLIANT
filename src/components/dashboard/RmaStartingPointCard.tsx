import React from "react";
import { Flag, ArrowRight } from "lucide-react";
import type { RmaStudentFocusDTO } from "@/lib/dashboard/student-dashboard-types";

/**
 * Phase 52: where the learner starts, set from their class's Rapid Mathematics Assessment (RMA) results. It never shows the
 * learner's classification or score: only a short, encouraging note and the topics to start with.
 */
export function RmaStartingPointCard({ data, onOpenLesson }: { data: RmaStudentFocusDTO; onOpenLesson: (lessonId: string) => void }) {
  return (
    <div className="mb-8 bg-white rounded-3xl border border-teal-100 p-5 shadow-xs space-y-3" data-testid="rma-starting-point">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center"><Flag className="w-3.5 h-3.5" /></div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Where you start</h2>
      </div>
      <p className="text-sm text-slate-700" data-testid="rma-starting-message">{data.message}</p>
      {data.topics.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-600">Topics to start with</p>
          <ul className="space-y-2">
            {data.topics.map((t) => (
              <li key={t.competencyId} className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3" data-testid="rma-topic">
                <span className="font-bold">{t.code}</span> {t.statement}
                {t.lessons.length > 0 && (
                  <button type="button" onClick={() => onOpenLesson(t.lessons[0].id)} className="mt-2 flex items-center gap-1 text-teal-700 font-bold hover:underline">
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
