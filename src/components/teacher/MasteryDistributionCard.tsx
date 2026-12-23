import React, { useState } from "react";
import { ChartNoAxesColumn } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { MASTERY_ORDER, MASTERY_STYLE } from "@/lib/mastery/mastery-style";
import type { MasteryDistributionDTO } from "@/lib/teacher/teacher-types";

export interface MasteryDistributionCardProps {
  distribution: MasteryDistributionDTO[];
  className?: string;
  /** Show this many skills first, with a button for the rest. */
  first?: number;
}

/** For each skill, how many learners are at each of the five mastery levels. */
export function MasteryDistributionCard({ distribution, className = "", first }: MasteryDistributionCardProps) {
  const [all, setAll] = useState(false);
  const shown = first && !all ? distribution.slice(0, first) : distribution;
  return (
    <Panel icon={<ChartNoAxesColumn />} title="Class Skill Mastery" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 -mt-1">
        <p className="text-sm text-slate-600">Number of learners at each level, from their lessons, practice and tests. Learners are not ranked.</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-slate-700" aria-label="Colours">
          {MASTERY_ORDER.map((l) => <li key={l} className="flex items-center gap-1.5"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: MASTERY_STYLE[l].color }} />{MASTERY_STYLE[l].label}</li>)}
        </ul>
      </div>
      {distribution.length === 0 ? <p className="mt-4 text-sm text-slate-600">No skill has any learner work yet.</p> : (
        <ul className="mt-4 grid gap-x-8 gap-y-4 lg:grid-cols-2">
          {shown.map((skill) => {
            const present = MASTERY_ORDER.filter((l) => skill.counts[l] > 0);
            return (
              <li key={skill.skillId} className="min-w-0">
                <p className="text-[15px] font-medium text-tuklas-topbar leading-snug">{skill.skillTitle}</p>
                {present.length === 0 ? <p className="mt-1 text-sm text-slate-600">No learner has started this skill.</p> : (
                  <>
                    <div aria-hidden="true" className="mt-1.5 h-3.5 flex gap-0.5 rounded-full overflow-hidden bg-white">
                      {present.map((l) => <span key={l} title={`${MASTERY_STYLE[l].label}: ${skill.counts[l]} of ${skill.totalEvaluated} learners`} style={{ flexGrow: skill.counts[l], flexBasis: 0, backgroundColor: MASTERY_STYLE[l].color }} />)}
                    </div>
                    <p className="mt-1 text-[13px] text-slate-600">{present.map((l) => `${MASTERY_STYLE[l].label} ${skill.counts[l]}`).join(" • ")}</p>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {first && distribution.length > first && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="mt-4 text-sm font-semibold text-tuklas-accent-blue hover:underline py-1">{all ? "Show fewer skills" : `Show all ${distribution.length} skills`}</button>
      )}
    </Panel>
  );
}
