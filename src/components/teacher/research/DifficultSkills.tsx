import React from "react";
import { TrendingDown } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { noteError } from "@/components/ui/styles";
import { RESEARCH_CONFIG } from "@/lib/research/research-config";
import type { DifficultSkillEvidence } from "@/lib/research/research-types";
import { mistakeName } from "@/lib/teacher/plain-names";

const RULE = RESEARCH_CONFIG.difficultSkillCriteria;
const LINE = Math.round(RULE.lowAccuracyThreshold * 100);
const HELP = Math.round(RULE.highHintRateThreshold * 100);

/** Skills that the learners get wrong often, or ask for help on often. */
export function DifficultSkills({ skills }: { skills: DifficultSkillEvidence[] | null }) {
  return (
    <Panel
      icon={<TrendingDown />}
      title="Difficult Skills"
      testId="difficult-skills"
      action={skills && skills.length > 0 ? <span className="inline-flex items-center h-7 px-3 rounded-full bg-[#FEF3C7] text-[#92400E] text-sm font-semibold whitespace-nowrap">{skills.length} found</span> : undefined}
    >
      {!skills ? (
        <p role="alert" className={noteError}>The skills did not load. Please try again.</p>
      ) : skills.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">No skill is in this list now. A skill is checked when at least {RESEARCH_CONFIG.thresholds.minStudentsForClassroomAggregate} learners gave {RULE.minAttemptsToFlag} answers or more on it.</p>
      ) : (
        <>
          <p className="-mt-1 mb-3 text-sm text-slate-600">Fewer than {LINE}% of the answers are right, or learners asked for help on more than {HELP}% of them. The line on each bar is at {LINE}%.</p>
          <ul className="divide-y divide-[#E8EEFB]">
            {skills.map((s) => {
              const right = s.accuracy * 100, mistake = s.primaryMisconceptions[0];
              return (
                <li key={s.skillId} className="py-3 first:pt-0 last:pb-0">
                  <p className="flex items-baseline justify-between gap-4">
                    <span className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{s.skillTitle}</span>
                    <span className="shrink-0 text-[15px] font-bold text-tuklas-topbar">{right.toFixed(0)}%<span className="sr-only"> of the answers are right</span></span>
                  </p>
                  <span aria-hidden="true" className="relative mt-2 block h-2.5 rounded-full bg-[#FDE0CF]">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-[#EA580C]" style={{ width: `${right}%` }} />
                    <span className="absolute -inset-y-1 w-[2px] bg-slate-600" style={{ left: `${LINE}%` }} />
                  </span>
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5 text-sm text-slate-600">
                    <span>{s.affectedStudentCount} of {s.totalStudentsEvaluated} learners are below {LINE}%</span>
                    <span>{s.evidenceCount} answers</span>
                    {s.hintDependenceRate > 0 && <span>Help asked for on {(s.hintDependenceRate * 100).toFixed(0)}% of them</span>}
                    {mistake && <span>Most common mistake: {mistakeName(mistake.category)}</span>}
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
}
