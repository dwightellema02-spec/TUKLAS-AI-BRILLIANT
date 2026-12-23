import React, { ReactNode, useMemo, useState } from "react";
import { MathText } from "@/components/ui/MathText";
import { field, selectField } from "@/components/ui/styles";
import type { CompetencyInfo } from "@/lib/curriculum/competency-list";
import { questionTypeLabel } from "@/lib/practice/question-types";
import { topicsOf } from "@/lib/teacher/question-picks";
import type { BankQuestion } from "@/lib/teacher/use-assessments";

export const QUESTION_LEVEL: Record<string, string> = { EASY: "Easy", MEDIUM: "Average", HARD: "Hard" };

/** The questions of the bank with a tick box each: used to build an assessment and to fill a practice set. */
export function QuestionPicker({ questions, competencies, isChosen, onToggle, startWithChosen = false, disabled = false, extra }: {
  questions: BankQuestion[];
  competencies: CompetencyInfo[];
  isChosen: (id: string) => boolean;
  onToggle: (question: BankQuestion, on: boolean) => void;
  /** Open with only the chosen questions shown. */
  startWithChosen?: boolean;
  disabled?: boolean;
  /** Shown at the right of a chosen question, for example its points. */
  extra?: (question: BankQuestion) => ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [topicId, setTopicId] = useState("");
  const [chosenOnly, setChosenOnly] = useState(startWithChosen);
  const topics = useMemo(() => topicsOf(questions, competencies), [questions, competencies]);
  const pool = topicId ? topics.find((t) => t.id === topicId)?.questions ?? [] : questions;
  const shown = pool.filter((q) => (!search || q.prompt.toLowerCase().includes(search.toLowerCase())) && (!chosenOnly || isChosen(q.id)));

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <input type="search" aria-label="Search questions" placeholder="Search questions..." value={search} onChange={(e) => setSearch(e.target.value)} className={`${field} flex-1 min-w-[160px] w-auto!`} />
        <select aria-label="Show competency" value={topicId} onChange={(e) => setTopicId(e.target.value)} className={`${selectField} w-auto! max-w-full sm:max-w-[250px]`}><option value="">All competencies</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
        <label className="flex items-center gap-2 min-h-[42px] text-sm text-slate-700"><input type="checkbox" checked={chosenOnly} onChange={(e) => setChosenOnly(e.target.checked)} className="w-4 h-4 accent-tuklas-primary" />Chosen only</label>
      </div>
      <ul data-testid="question-picker" className="mt-3 max-h-[400px] overflow-y-auto rounded-xl border border-[#D9E2F5] divide-y divide-[#E8EEFB]">
        {shown.length === 0 && <li className="p-4 text-sm text-slate-600">{questions.length === 0 ? "No published questions yet. Create and publish some in the question bank." : chosenOnly && !search && !topicId ? "No question chosen yet." : "No question matches."}</li>}
        {shown.map((q) => {
          const on = isChosen(q.id);
          return (
            <li key={q.id} className={`flex items-start gap-3 px-3.5 py-3 text-sm ${on ? "bg-[#F1F5FE]" : ""}`}>
              <input type="checkbox" aria-label={`Use question: ${q.prompt}`} checked={on} disabled={disabled} onChange={(e) => onToggle(q, e.target.checked)} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />
              <span className="flex-1 min-w-0 text-slate-900"><MathText content={q.prompt} />
                <span className="block mt-1 text-[13px] text-slate-600">{questionTypeLabel(q.type)}{q.difficulty ? ` • ${QUESTION_LEVEL[q.difficulty] ?? q.difficulty}` : ""}{q.skill?.title ? ` • ${q.skill.title}` : ""}{!q.skillId && <span data-testid="picker-no-skill" className="ml-2 font-semibold text-[#92400E]" title="Results on this question cannot count towards skill mastery">no skill</span>}</span>
              </span>
              {on && extra?.(q)}
            </li>
          );
        })}
      </ul>
    </>
  );
}
