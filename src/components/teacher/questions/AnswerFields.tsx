import React, { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { QuestionType } from "@prisma/client";
import { btnOutline, field, fieldLabel } from "@/components/ui/styles";
import { ChoiceList } from "./ChoiceList";

type Set<T> = (value: T) => void;

/** The fields of the seven question types and how to change them. The page keeps the values. */
export interface AnswerFieldsProps {
  type: QuestionType;
  choices: Array<{ id: string; text: string }>;
  setChoices: Set<Array<{ id: string; text: string }>>;
  correctChoiceId: string;
  setCorrectChoiceId: Set<string>;
  numericAnswer: string;
  setNumericAnswer: Set<string>;
  numericTolerance: number;
  setNumericTolerance: Set<number>;
  textAnswer: string;
  setTextAnswer: Set<string>;
  acceptableAnswersText: string;
  setAcceptableAnswersText: Set<string>;
  caseSensitive: boolean;
  setCaseSensitive: Set<boolean>;
  tfAnswer: boolean;
  setTfAnswer: Set<boolean>;
  equationAnswer: string;
  setEquationAnswer: Set<string>;
  matchingPairs: Array<{ left: string; right: string }>;
  setMatchingPairs: Set<Array<{ left: string; right: string }>>;
  orderingItems: string[];
  setOrderingItems: Set<string[]>;
}

const hint = "text-sm text-slate-600";
const code = "rounded bg-[#EEF1FE] px-1.5 py-0.5 text-[13px] font-medium text-tuklas-topbar";

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#FEF3F2] hover:text-[#B42318]"><Trash2 className="w-[18px] h-[18px]" /></button>;
}
function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className={btnOutline}><Plus className="w-4 h-4" />{children}</button>;
}
export function AnswerFields(p: AnswerFieldsProps) {
  switch (p.type) {
    case "MULTIPLE_CHOICE":
      // when the correct choice is removed, the first one takes its place
      return <ChoiceList name="correct-choice" choices={p.choices} correctId={p.correctChoiceId} onChange={(choices, id) => { p.setChoices(choices); p.setCorrectChoiceId(id || choices[0]?.id || ""); }} />;

    case "NUMERIC_INPUT":
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="q-number" className={fieldLabel}>Correct number</label><input id="q-number" type="text" value={p.numericAnswer} onChange={(e) => p.setNumericAnswer(e.target.value)} placeholder="e.g. -15 or 5" className={field} /></div>
          <div>
            <label htmlFor="q-tolerance" className={fieldLabel}>Allowed difference (optional)</label>
            <input id="q-tolerance" type="number" step="any" value={p.numericTolerance} onChange={(e) => p.setNumericTolerance(parseFloat(e.target.value) || 0)} placeholder="0 (exact match)" className={field} />
            <p className={`mt-1.5 ${hint}`}>0 means the number must match exactly. 0.01 also accepts a rounded answer.</p>
          </div>
        </div>
      );

    case "TEXT_INPUT":
      return (
        <div className="space-y-4">
          <div><label htmlFor="q-text" className={fieldLabel}>Correct answer</label><input id="q-text" type="text" value={p.textAnswer} onChange={(e) => p.setTextAnswer(e.target.value)} placeholder="e.g. 8" className={field} /></div>
          <div><label htmlFor="q-alt" className={fieldLabel}>Other answers to accept (separate with commas)</label><input id="q-alt" type="text" value={p.acceptableAnswersText} onChange={(e) => p.setAcceptableAnswersText(e.target.value)} placeholder="e.g. +8, positive 8, eight" className={field} /></div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-tuklas-topbar"><input type="checkbox" checked={p.caseSensitive} onChange={(e) => p.setCaseSensitive(e.target.checked)} className="w-[18px] h-[18px] accent-tuklas-primary" />Capital and small letters must match</label>
        </div>
      );

    case "TRUE_FALSE":
      return (
        <fieldset>
          <legend className={fieldLabel}>Correct answer</legend>
          <div className="flex gap-3">
            {[true, false].map((v) => (
              <label key={String(v)} className={`flex items-center gap-2.5 min-h-[44px] px-4 rounded-xl border text-sm font-semibold ${p.tfAnswer === v ? "border-[#A6E0B8] bg-[#F4FCF7]" : "border-[#D9E2F5]"} text-tuklas-topbar`}>
                <input type="radio" name="tf-correct" checked={p.tfAnswer === v} onChange={() => p.setTfAnswer(v)} className="w-[18px] h-[18px] accent-tuklas-primary" />
                {v ? "True" : "False"}
              </label>
            ))}
          </div>
        </fieldset>
      );

    case "EQUATION":
      return (
        <div>
          <label htmlFor="q-equation" className={fieldLabel}>Correct solution</label>
          <input id="q-equation" type="text" value={p.equationAnswer} onChange={(e) => p.setEquationAnswer(e.target.value)} placeholder="e.g. x = 7" className={field} />
          <p className={`mt-1.5 ${hint}`}>Tuklas also accepts the same solution written as <code className={code}>7 = x</code> or just <code className={code}>7</code>.</p>
        </div>
      );

    case "MATCHING":
      return (
        <div className="space-y-3">
          <p className={hint}>Write the pairs that belong together. Learners see the right side in mixed order.</p>
          {p.matchingPairs.map((pair, idx) => {
            const change = (part: Partial<typeof pair>) => p.setMatchingPairs(p.matchingPairs.map((x, i) => (i === idx ? { ...x, ...part } : x)));
            return (
              <div key={idx} className="flex items-center gap-2">
                <input type="text" aria-label={`Pair ${idx + 1}, left`} value={pair.left} onChange={(e) => change({ left: e.target.value })} placeholder="Left (e.g. -5)" className={`${field} flex-1 min-w-0`} />
                <span aria-hidden="true" className="text-slate-500 font-bold">→</span>
                <input type="text" aria-label={`Pair ${idx + 1}, right`} value={pair.right} onChange={(e) => change({ right: e.target.value })} placeholder="Right (e.g. 5)" className={`${field} flex-1 min-w-0`} />
                {p.matchingPairs.length > 1 && <RemoveButton label={`Remove pair ${idx + 1}`} onClick={() => p.setMatchingPairs(p.matchingPairs.filter((_, i) => i !== idx))} />}
              </div>
            );
          })}
          <AddButton onClick={() => p.setMatchingPairs([...p.matchingPairs, { left: "", right: "" }])}>Add Pair</AddButton>
        </div>
      );

    case "ORDERING":
      return (
        <div className="space-y-3">
          <p className={hint}>Write the items in the correct order, first item on top.</p>
          {p.orderingItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="w-7 h-7 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
              <input type="text" aria-label={`Item ${idx + 1}`} value={item} onChange={(e) => p.setOrderingItems(p.orderingItems.map((x, i) => (i === idx ? e.target.value : x)))} placeholder={`Item ${idx + 1}`} className={`${field} flex-1 min-w-0`} />
              {p.orderingItems.length > 2 && <RemoveButton label={`Remove item ${idx + 1}`} onClick={() => p.setOrderingItems(p.orderingItems.filter((_, i) => i !== idx))} />}
            </div>
          ))}
          <AddButton onClick={() => p.setOrderingItems([...p.orderingItems, ""])}>Add Item</AddButton>
        </div>
      );

    default:
      return null;
  }
}
