import React, { useState } from "react";
import { Clock } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { whenText } from "@/lib/dashboard/day-streak";
import { QUESTION_TYPE_LABEL } from "@/lib/practice/question-types";

export interface PracticeSessionItem {
  id: string;
  practiceSetId: string;
  status: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  startedAt: string;
  completedAt: string | null;
  practiceSet?: { id: string; title: string; description?: string | null } | null;
}

/** Green from 85%, amber from 60%, orange below: the same limits the adaptive rules use. */
export const scorePill = (score: number) => (score >= 85 ? "bg-[#DCFCE7] text-[#15803D]" : score >= 60 ? "bg-[#FEF3C7] text-[#B45309]" : "bg-[#FFEDD5] text-[#C2410C]");

/** Past practice sessions, newest first. Opening one starts the same set again. */
export function PracticeHistoryCard({ sessions, first = 5, onOpen }: { sessions: PracticeSessionItem[] | null; first?: number; onOpen?: (practiceSetId: string) => void }) {
  const [all, setAll] = useState(false);
  const shown = (sessions ?? []).slice(0, all ? undefined : first);
  return (
    <Panel title={<>Practice History <span className="whitespace-nowrap">&amp; Recent Sessions</span></>}>
      <p className="flex items-center gap-2 text-sm font-semibold text-tuklas-topbar"><Clock aria-hidden="true" className="w-5 h-5 text-tuklas-primary" />Past Sessions</p>
      {sessions === null ? (
        <p className="py-4 text-sm text-slate-500">Loading…</p>
      ) : sessions.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">No practice sessions yet. Your finished sets will be listed here with their scores.</p>
      ) : (
        <ul className="mt-1 divide-y divide-[#E8EEFB]">
          {shown.map((s) => {
            const done = s.status === "COMPLETED";
            return (
              <li key={s.id} className="py-2.5 flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  {onOpen ? (
                    <button type="button" onClick={() => onOpen(s.practiceSetId)} title="Practice this set again" className="block w-full text-left text-sm font-semibold text-tuklas-topbar leading-snug hover:underline line-clamp-2">{s.practiceSet?.title ?? "Practice"}</button>
                  ) : (
                    <p className="text-sm font-semibold text-tuklas-topbar leading-snug line-clamp-2">{s.practiceSet?.title ?? "Practice"}</p>
                  )}
                  <p className="text-xs text-slate-500 mt-0.5">{whenText(s.completedAt ?? s.startedAt)}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${done ? scorePill(s.score) : "bg-slate-100 text-slate-600"}`}>
                  {done ? `${s.correctAnswers}/${s.totalQuestions} Correct • ${s.score}%` : "Not finished"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {(sessions?.length ?? 0) > first && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="mt-1 text-sm font-semibold text-tuklas-accent-blue hover:underline">{all ? "Show Less" : `See all ${sessions!.length} sessions`}</button>
      )}
    </Panel>
  );
}

export function QuestionTypesCard() {
  return (
    <Panel title="Question Types In Tuklas">
      <p className="text-sm text-slate-700 leading-relaxed">{Object.values(QUESTION_TYPE_LABEL).join(" • ")}</p>
    </Panel>
  );
}
