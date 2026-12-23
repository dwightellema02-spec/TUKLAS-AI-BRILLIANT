import React from "react";
import { ArrowRight, CircleCheck, TrendingDown } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import type { DifficultSkillDTO } from "@/lib/teacher/teacher-types";

export interface DifficultSkillsCardProps {
  skills: DifficultSkillDTO[];
  onInspectSkill?: (skillId: string) => void;
}

/** Skills that many learners are still learning or developing. */
export function DifficultSkillsCard({ skills, onInspectSkill }: DifficultSkillsCardProps) {
  return (
    <Panel icon={<TrendingDown />} title="Skills Needing Attention">
      {skills.length === 0 ? (
        <p className="flex items-start gap-3 rounded-xl border border-[#A6E0B8] bg-[#EFFBF3] px-4 py-3 text-sm text-[#166534]"><CircleCheck aria-hidden="true" className="w-5 h-5 shrink-0" />No skill needs urgent attention right now.</p>
      ) : (
        <ul className="space-y-2.5">
          {skills.map((s) => (
            <li key={s.skillId} className="rounded-xl border border-[#F3D48B] bg-[#FFFBF0] px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{s.skillTitle}</p>
                <span className="shrink-0 inline-flex items-center h-6 px-2.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">{s.averageAccuracy === null ? "No accuracy yet" : `${s.averageAccuracy}% accuracy`}</span>
              </div>
              <p className="mt-1 text-sm text-slate-700 leading-snug">{s.reason}</p>
              {onInspectSkill && <button type="button" onClick={() => onInspectSkill(s.skillId)} className="mt-1.5 inline-flex items-center gap-1.5 min-h-[30px] text-sm font-semibold text-tuklas-primary hover:underline">View Learners<span className="sr-only"> for {s.skillTitle}</span><ArrowRight className="w-4 h-4" /></button>}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
