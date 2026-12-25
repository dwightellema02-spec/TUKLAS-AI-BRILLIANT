import React from "react";
import { UserRound } from "lucide-react";
import { MEASURE_LEVEL, MEASURES } from "@/components/teacher/research/measure-style";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { noteError, selectField } from "@/components/ui/styles";
import type { ResearchMetricResult, StudentResearchProfile } from "@/lib/research/research-types";
import type { ResearchLearner } from "@/lib/teacher/use-research";

/** The facts behind a measure, in a few words. */
const basis = (m: ResearchMetricResult) => {
  const e = m.evidence;
  if (m.metric === "ACCURACY") return `${e.correctAttempts} of ${e.totalAttempts} answers right`;
  if (m.metric === "UNDERSTANDING") return `From ${e.totalAttempts} answers and ${e.checkpointCount ?? 0} checkpoint${e.checkpointCount === 1 ? "" : "s"}`;
  if (m.metric === "APPLICATION") return `${e.applicationCorrect ?? 0} of ${e.applicationAttempts ?? 0} answers right`;
  return `Longest run: ${e.streakStability ?? 0} right in a row`;
};

/** Accuracy, understanding, application and consistency of one learner. */
export function LearnerMeasures({ learners, total, learnerId, onLearner, profile, onOpen }: {
  learners: ResearchLearner[] | null;
  total: number | null;
  learnerId: string;
  onLearner: (id: string) => void;
  /** Undefined while it loads, null when it could not be read. */
  profile: StudentResearchProfile | null | undefined;
  onOpen: (id: string) => void;
}) {
  return (
    <Panel icon={<UserRound />} title="Measures of One Learner" action={learnerId ? <PanelLink onClick={() => onOpen(learnerId)}>Learner profile</PanelLink> : undefined} testId="learner-measures">
      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 sm:max-w-md">
        <span className="shrink-0">Learner</span>
        <select data-testid="research-learner" value={learnerId} onChange={(e) => onLearner(e.target.value)} disabled={!learners} className={`${selectField} min-w-0`}>
          <option value="">Choose a learner...</option>
          {(learners ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      {learners && total !== null && total > learners.length && <p className="mt-2 text-[13px] text-slate-600">The list shows {learners.length} of {total} learners. Choose a class to see the others.</p>}

      {!learnerId ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">{learners?.length === 0 ? "There are no learners here yet." : "Choose a learner to see accuracy, understanding, application and consistency."}</p>
      ) : profile === undefined ? (
        <p role="status" className="mt-4 text-sm text-slate-600">Loading the measures...</p>
      ) : profile === null ? (
        <p role="alert" className={`${noteError} mt-4`}>The measures did not load. Please try again.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 2xl:grid-cols-4 gap-3.5">
          {MEASURES.map(({ key, label, needs, of }) => {
            const m = profile.metrics[key], level = MEASURE_LEVEL[m.level], known = m.level !== "INSUFFICIENT_EVIDENCE";
            return (
              <li key={key} data-testid={`measure-${key}`} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3.5 min-w-0">
                <p className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="text-sm font-medium text-tuklas-topbar">{label}</span>
                  <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap ${level.pill}`}>{level.label}</span>
                </p>
                <p className="mt-1.5 text-[23px] font-bold text-tuklas-topbar leading-tight">{known ? `${(m.value * 100).toFixed(1)}%` : "–"}</p>
                <span aria-hidden="true" className="mt-2 block h-2 rounded-full overflow-hidden" style={{ backgroundColor: level.track }}>{known && <span className="block h-full rounded-full" style={{ width: `${m.value * 100}%`, backgroundColor: level.bar }} />}</span>
                <p className="mt-2 text-sm text-slate-600 leading-snug">{known ? basis(m) : `Needs ${needs} ${of}. Has ${m.evidenceCount}.`}</p>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
