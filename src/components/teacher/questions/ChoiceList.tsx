import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { btnOutline, field } from "@/components/ui/styles";

export interface Choice { id: string; text: string }

/** A starter text such as "First option" is selected when the box is opened, so typing replaces it. */
const selectStarter = (e: React.FocusEvent<HTMLInputElement>) => { if (/^(First|Second|Third|Fourth) option$/.test(e.target.value)) e.target.select(); };

/** The answer choices of a multiple-choice question: one box for each choice, and a round button to mark the correct one. */
export function ChoiceList({ choices, correctId, onChange, name }: { choices: Choice[]; correctId: string; onChange: (choices: Choice[], correctId: string) => void; name: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">Write the choices, then mark the correct one.</p>
      {choices.map((c, index) => {
        const letter = String.fromCharCode(65 + (index % 26));
        const correct = correctId === c.id;
        return (
          <div key={c.id || index} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${correct ? "border-[#A6E0B8] bg-[#F4FCF7]" : "border-[#D9E2F5] bg-white"}`}>
            <label className="flex items-center gap-2 shrink-0 py-1.5 text-sm font-bold text-tuklas-topbar">
              <input type="radio" name={name} aria-label={`Choice ${letter} is correct`} checked={correct} onChange={() => onChange(choices, c.id)} className="w-[18px] h-[18px] accent-tuklas-primary" />
              {letter}
            </label>
            <input type="text" aria-label={`Choice ${letter}`} value={c.text} onFocus={selectStarter} onChange={(e) => onChange(choices.map((x, i) => (i === index ? { ...x, text: e.target.value } : x)), correctId)} placeholder={`Option ${index + 1}`} className={`${field} flex-1 min-w-0`} />
            {choices.length > 2 && (
              <button type="button" onClick={() => onChange(choices.filter((_, i) => i !== index), correct ? "" : correctId)} aria-label={`Remove choice ${letter}`} title={`Remove choice ${letter}`} className="shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#FEF3F2] hover:text-[#B42318]"><Trash2 className="w-[18px] h-[18px]" /></button>
            )}
          </div>
        );
      })}
      <button type="button" onClick={() => onChange([...choices, { id: `opt_${Date.now()}`, text: "" }], correctId)} className={btnOutline}><Plus className="w-4 h-4" />Add Choice</button>
    </div>
  );
}
