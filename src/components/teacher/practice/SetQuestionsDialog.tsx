import React, { useMemo, useState } from "react";
import { QuestionPicker } from "@/components/teacher/QuestionPicker";
import { Dialog } from "@/components/ui/Dialog";
import { btnPrimary, noteError, noteInfo } from "@/components/ui/styles";
import { typeSummary } from "@/lib/teacher/question-picks";
import type { BankQuestion } from "@/lib/teacher/use-assessments";
import type { SetChoices } from "@/lib/teacher/use-set-choices";

/** The questions of one practice set. A tick adds a question, removing the tick takes it out; each change is saved at once. */
export function SetQuestionsDialog({ set, choices, canChange, onClose, onChanged }: { set: any; choices: SetChoices | null; canChange: boolean; onClose: () => void; onChanged: () => void }) {
  const own: BankQuestion[] = useMemo(() => (set.questions ?? []).map((x: any) => x.question).filter(Boolean), [set]);
  const [inSet, setInSet] = useState<string[]>(() => own.map((q) => q.id));
  const [seen] = useState(own); // stays in the list after it is taken out, so a mistake can be put right
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // questions of the set that are not in the published bank (for example archived later) are listed as well
  const questions = useMemo(() => {
    const bank = choices?.questions ?? [];
    return [...seen.filter((q) => !bank.some((b) => b.id === q.id)), ...bank];
  }, [choices, seen]);

  const toggle = async (q: BankQuestion, on: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const res = on
        ? await fetch(`/api/practice-sets/${set.id}/questions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId: q.id }) })
        : await fetch(`/api/practice-sets/${set.id}/questions/${q.id}`, { method: "DELETE" });
      if (res.ok) {
        setInSet((ids) => (on ? [...ids, q.id] : ids.filter((x) => x !== q.id)));
        onChanged();
      } else {
        const json = await res.json().catch(() => ({}));
        setError(json.error || "The change could not be saved.");
      }
    } catch {
      setError("The change could not be saved. Check the internet connection, then try again.");
    } finally {
      setSaving(false);
    }
  };

  const chosen = questions.filter((q) => inSet.includes(q.id));
  return (
    <Dialog wide testId="set-questions" title={`Questions in "${set.title}"`} text={canChange ? "Tick a question to add it. Remove the tick to take it out. Every change is saved at once." : undefined} onClose={onClose} footer={<button type="button" onClick={onClose} className={btnPrimary}>Done</button>}>
      <div className="space-y-3">
        {!canChange && <p className={noteInfo}>Another teacher made this set, so you can only look at it.</p>}
        {error && <p role="alert" className={noteError}>{error}</p>}
        <p className="text-sm text-slate-700"><b data-testid="set-question-count">{inSet.length} question{inSet.length === 1 ? "" : "s"}</b>{chosen.length > 0 ? `: ${typeSummary(chosen)}` : ""}{saving ? " • Saving…" : ""}</p>
        {choices ? (
          <QuestionPicker questions={questions} competencies={choices.competencies} isChosen={(id) => inSet.includes(id)} onToggle={toggle} startWithChosen={inSet.length > 0} disabled={saving || !canChange} />
        ) : (
          <p className="text-sm text-slate-600">Loading questions…</p>
        )}
      </div>
    </Dialog>
  );
}
