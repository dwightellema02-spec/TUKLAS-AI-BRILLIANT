import React, { useMemo, useState } from "react";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, selectField, textarea } from "@/components/ui/styles";
import { questionTypeLabel } from "@/lib/practice/question-types";
import { topicsOf, typeSummary } from "@/lib/teacher/question-picks";
import { ASSESSMENT_KINDS, AssessmentDraft, Assessments } from "@/lib/teacher/use-assessments";

const LEVEL: Record<string, string> = { EASY: "Easy", MEDIUM: "Average", HARD: "Hard" };

/** The full form: details on the left, questions from the bank on the right. It saves a draft; publishing is a separate step. */
export function AssessmentBuilder({ data, draft, setDraft, onClose }: { data: Assessments; draft: AssessmentDraft; setDraft: (d: AssessmentDraft) => void; onClose: (saved: boolean) => void }) {
  const { questions, competencies, busy, create } = data;
  const [search, setSearch] = useState("");
  const [topicId, setTopicId] = useState("");
  const [chosenOnly, setChosenOnly] = useState(() => Object.keys(draft.picked).length > 0); // coming from the quick builder: show what it drew
  const set = (patch: Partial<AssessmentDraft>) => setDraft({ ...draft, ...patch });
  const topics = useMemo(() => topicsOf(questions, competencies), [questions, competencies]);
  const pool = topicId ? topics.find((t) => t.id === topicId)?.questions ?? [] : questions;
  const shown = pool.filter((q) => (!search || q.prompt.toLowerCase().includes(search.toLowerCase())) && (!chosenOnly || q.id in draft.picked));
  const pickedCount = Object.keys(draft.picked).length;
  const points = Object.values(draft.picked).reduce((a, b) => a + b, 0);

  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (await create(draft)) onClose(true); };
  const toggle = (id: string, on: boolean) => { const next = { ...draft.picked }; if (on) next[id] = next[id] ?? 1; else delete next[id]; set({ picked: next }); };

  return (
    <Panel title="Build an Assessment">
      <form onSubmit={submit} data-testid="assessment-form" className="grid grid-cols-1 gap-x-7 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="space-y-3.5">
          <div><label htmlFor="asm-title" className={fieldLabel}>Title</label><input id="asm-title" data-testid="asm-title" value={draft.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} required placeholder="e.g. Term 1 Pre-Test" className={field} /></div>
          <div><label htmlFor="asm-type" className={fieldLabel}>Kind</label><select id="asm-type" data-testid="asm-type" value={draft.type} onChange={(e) => set({ type: e.target.value })} className={selectField}>{ASSESSMENT_KINDS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div><label htmlFor="asm-desc" className={fieldLabel}>Description (optional)</label><textarea id="asm-desc" rows={2} value={draft.description} onChange={(e) => set({ description: e.target.value })} maxLength={1000} placeholder="What learners read before they start" className={textarea} /></div>
          <div className="grid grid-cols-2 gap-3.5 items-end">
            <div><label htmlFor="asm-time" className={fieldLabel}>Minutes (optional)</label><input id="asm-time" value={draft.timeLimit} onChange={(e) => set({ timeLimit: e.target.value })} inputMode="numeric" placeholder="No limit" className={field} /></div>
            <div><label htmlFor="asm-pass" className={fieldLabel}>Passing score %</label><input id="asm-pass" value={draft.passing} onChange={(e) => set({ passing: e.target.value })} inputMode="numeric" className={field} /></div>
          </div>
          <p className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-3.5 py-3 text-sm text-slate-700"><b>{pickedCount} question{pickedCount === 1 ? "" : "s"} chosen</b>{pickedCount > 0 ? ` • ${points} point${points === 1 ? "" : "s"} • ${typeSummary(questions.filter((q) => q.id in draft.picked))}` : ". Tick the questions to use."}</p>
          <div className="flex flex-wrap gap-2.5">
            <button type="submit" data-testid="create-assessment" disabled={busy || pickedCount === 0 || draft.title.trim().length < 3} className={btnPrimary}>{busy ? "Creating…" : "Create draft"}</button>
            <button type="button" onClick={() => onClose(false)} className={btnOutline}>Cancel</button>
          </div>
        </div>

        <div className="min-w-0">
          <p className={fieldLabel}>Questions from your bank</p>
          <div className="flex flex-wrap gap-2.5">
            <input type="search" aria-label="Search questions" placeholder="Search questions..." value={search} onChange={(e) => setSearch(e.target.value)} className={`${field} flex-1 min-w-[160px] w-auto!`} />
            <select aria-label="Show competency" value={topicId} onChange={(e) => setTopicId(e.target.value)} className={`${selectField} w-auto! max-w-full sm:max-w-[250px]`}><option value="">All competencies</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
            <label className="flex items-center gap-2 min-h-[42px] text-sm text-slate-700"><input type="checkbox" checked={chosenOnly} onChange={(e) => setChosenOnly(e.target.checked)} className="w-4 h-4 accent-tuklas-primary" />Chosen only</label>
          </div>
          <ul data-testid="question-picker" className="mt-3 max-h-[400px] overflow-y-auto rounded-xl border border-[#D9E2F5] divide-y divide-[#E8EEFB]">
            {shown.length === 0 && <li className="p-4 text-sm text-slate-600">{questions.length === 0 ? "No published questions yet. Create and publish some in the question bank." : "No question matches."}</li>}
            {shown.map((q) => (
              <li key={q.id} className={`flex items-start gap-3 px-3.5 py-3 text-sm ${q.id in draft.picked ? "bg-[#F1F5FE]" : ""}`}>
                <input type="checkbox" aria-label={`Use question: ${q.prompt}`} checked={q.id in draft.picked} onChange={(e) => toggle(q.id, e.target.checked)} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />
                <span className="flex-1 min-w-0 text-slate-900"><MathText content={q.prompt} />
                  <span className="block mt-1 text-[13px] text-slate-600">{questionTypeLabel(q.type)}{q.difficulty ? ` • ${LEVEL[q.difficulty] ?? q.difficulty}` : ""}{q.skill?.title ? ` • ${q.skill.title}` : ""}{!q.skillId && <span data-testid="picker-no-skill" className="ml-2 font-semibold text-[#92400E]" title="Results on this question cannot count towards skill mastery">no skill</span>}</span>
                </span>
                {q.id in draft.picked && <label className="flex items-center gap-1.5 text-[13px] text-slate-600">Points<input aria-label="Points" value={draft.picked[q.id]} inputMode="decimal" onChange={(e) => set({ picked: { ...draft.picked, [q.id]: Number(e.target.value) || 0 } })} className="w-12 h-8 rounded-md border border-[#C9D3EA] bg-white px-1.5 text-center text-sm" /></label>}
              </li>
            ))}
          </ul>
        </div>
      </form>
    </Panel>
  );
}
