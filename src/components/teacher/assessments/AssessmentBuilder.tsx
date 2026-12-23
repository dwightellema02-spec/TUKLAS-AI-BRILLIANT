import React from "react";
import { QuestionPicker } from "@/components/teacher/QuestionPicker";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, selectField, textarea } from "@/components/ui/styles";
import { typeSummary } from "@/lib/teacher/question-picks";
import { ASSESSMENT_KINDS, AssessmentDraft, Assessments } from "@/lib/teacher/use-assessments";

/** The full form: details on the left, questions from the bank on the right. It saves a draft; publishing is a separate step. */
export function AssessmentBuilder({ data, draft, setDraft, onClose }: { data: Assessments; draft: AssessmentDraft; setDraft: (d: AssessmentDraft) => void; onClose: (saved: boolean) => void }) {
  const { questions, competencies, busy, create } = data;
  const set = (patch: Partial<AssessmentDraft>) => setDraft({ ...draft, ...patch });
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
          <QuestionPicker
            questions={questions}
            competencies={competencies}
            isChosen={(id) => id in draft.picked}
            onToggle={(q, on) => toggle(q.id, on)}
            startWithChosen={pickedCount > 0} // coming from the quick builder: show what it drew
            extra={(q) => <label className="flex items-center gap-1.5 text-[13px] text-slate-600">Points<input aria-label="Points" value={draft.picked[q.id]} inputMode="decimal" onChange={(e) => set({ picked: { ...draft.picked, [q.id]: Number(e.target.value) || 0 } })} className="w-12 h-8 rounded-md border border-[#C9D3EA] bg-white px-1.5 text-center text-sm" /></label>}
          />
        </div>
      </form>
    </Panel>
  );
}
