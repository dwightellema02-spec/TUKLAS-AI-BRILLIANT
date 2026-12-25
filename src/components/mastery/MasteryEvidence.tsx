import React from "react";
import { Sparkles } from "lucide-react";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { StatTile } from "@/components/ui/StatTile";
import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import { MASTERY_CONFIG } from "@/config/mastery-learning";
import { MASTERY_STYLE } from "@/lib/mastery/mastery-style";
import { questionTypeLabel } from "@/lib/practice/question-types";
import type { MasteryLevel, SkillMasteryDTO } from "@/lib/mastery/mastery-types";

/*
 * What a skill's mastery level is based on. Used by the learner's skill page and by the window that opens from the
 * Learning Path and the teacher's learner insights, so both always show the same evidence.
 */

const pct = (n: number | undefined) => `${Math.round((n ?? 0) * 100)}%`;
const LEVELS = ["EASY", "MEDIUM", "HARD"] as const;
export const day = (iso: string) => new Date(iso).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });

/** The stored sentences hold level codes and "|" between facts: "Current mastery level: MASTERED", "32 attempts | Overall: 96%". */
const plain = (text: string) =>
  text.replace(/\b(NOT_STARTED|LEARNING|DEVELOPING|PROFICIENT|MASTERED)\b/g, (code) => MASTERY_STYLE[code as MasteryLevel].label).replace(/\s*\|\s*/g, " • ");

/** Why the learner has this level and what to do next. */
export function MasterySummary({ mastery }: { mastery: SkillMasteryDTO }) {
  const { explanation } = mastery;
  return (
    <div className="rounded-xl border border-[#C9D9F9] bg-[#F1F5FE] px-4 py-3.5">
      <p className="flex items-start gap-2.5 text-[15px] font-semibold text-tuklas-topbar leading-snug">
        <Sparkles aria-hidden="true" className="w-5 h-5 mt-px shrink-0 text-tuklas-primary" />
        {plain(explanation?.summary || mastery.evidenceSummary)}
      </p>
      {explanation?.why && <p className="mt-2 text-sm text-slate-700 leading-relaxed"><b className="font-semibold text-tuklas-topbar">Why this level: </b>{plain(explanation.why)}</p>}
      {explanation?.nextStep && <p className="mt-1 text-sm text-slate-700 leading-relaxed"><b className="font-semibold text-tuklas-topbar">Next step: </b>{explanation.nextStep}</p>}
    </div>
  );
}

/** The four numbers the mastery rules look at. */
export function MasteryNumbers({ mastery, className = "grid-cols-2 sm:grid-cols-4" }: { mastery: SkillMasteryDTO; className?: string }) {
  return (
    <div className={`grid gap-3 ${className}`}>
      <StatTile label="Overall Accuracy" value={pct(mastery.accuracy)}>{mastery.attemptCount} {mastery.attemptCount === 1 ? "answer" : "answers"}</StatTile>
      <StatTile label="Recent Accuracy" value={pct(mastery.recentAccuracy)}>Last {MASTERY_CONFIG.recentAttemptWindowSize} answers</StatTile>
      <StatTile label="Consistency" value={pct(mastery.consistencyScore)}>Steady results</StatTile>
      <StatTile label="Application" value={pct(mastery.applicationScore)}>Beyond multiple choice</StatTile>
    </div>
  );
}

export const hasDifficulty = (mastery: SkillMasteryDTO) => Boolean(mastery.metadata?.difficulty);

/** Correct answers at each question difficulty. */
export function DifficultyBars({ mastery }: { mastery: SkillMasteryDTO }) {
  const stats = mastery.metadata?.difficulty;
  return (
    <ul className="space-y-3">
      {LEVELS.map((level) => {
        const s = stats?.[level] ?? { attempts: 0, correct: 0, accuracy: 0 };
        return (
          <li key={level}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <span className="font-medium text-tuklas-topbar">{LEVEL_NAME[level]}</span>
              <span className="text-slate-600">{s.attempts > 0 ? <><b className="font-semibold text-tuklas-topbar">{pct(s.accuracy)}</b> • {s.correct} of {s.attempts} correct</> : "No answers yet"}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-[#E3EAF9] overflow-hidden"><div className="h-full rounded-full bg-tuklas-accent-blue" style={{ width: pct(s.accuracy) }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

export const hasQuestionTypes = (mastery: SkillMasteryDTO) => Object.keys(mastery.metadata?.questionTypes ?? {}).length > 0;

/** Accuracy in each question type the learner has met for this skill. */
export function QuestionTypeResults({ mastery }: { mastery: SkillMasteryDTO }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {Object.entries(mastery.metadata?.questionTypes ?? {}).map(([type, s]) => (
        <li key={type} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-3.5 py-2 text-sm">
          <span className="font-medium text-tuklas-topbar">{questionTypeLabel(type)}</span>
          <span className="text-slate-600"> • {pct(s.accuracy)} in {s.attempts} {s.attempts === 1 ? "answer" : "answers"}</span>
        </li>
      ))}
    </ul>
  );
}

/** Every change of level, the newest first. */
export function MasteryHistory({ mastery }: { mastery: SkillMasteryDTO }) {
  const rows = [...(mastery.history ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (rows.length === 0) return <p className="text-sm text-slate-600 leading-relaxed">No change of level yet. Each change will be listed here with its reason.</p>;
  return (
    <ol className="relative ml-1.5 border-l-2 border-[#D5DFF5] space-y-4">
      {rows.map((h, i) => (
        <li key={h.id || i} className="relative pl-5">
          <span aria-hidden="true" className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full ring-2 ring-white" style={{ backgroundColor: MASTERY_STYLE[h.newStatus]?.color }} />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <MasteryBadge level={h.newStatus} size="sm" />
            {h.previousStatus && <span className="text-[13px] text-slate-500">from {MASTERY_STYLE[h.previousStatus]?.label ?? h.previousStatus}</span>}
            <span className="text-[13px] text-slate-500">{day(h.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm text-slate-700 leading-relaxed">{plain(h.reason)}</p>
        </li>
      ))}
    </ol>
  );
}
