import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { btnOutline, field, fieldLabel } from "@/components/ui/styles";

/** The learning objectives of a lesson, with a box to add the next one. */
export function ObjectiveList({ objectives, draft, onDraft, onAdd, onRemove }: { objectives: string[]; draft: string; onDraft: (text: string) => void; onAdd: () => void; onRemove: (index: number) => void }) {
  return (
    <div>
      <label htmlFor="new-objective" className={fieldLabel}>Learning objectives</label>
      {objectives.length > 0 && (
        <ol className="mb-3 rounded-xl border border-[#D9E2F5] divide-y divide-[#E8EEFB]">
          {objectives.map((text, i) => (
            <li key={i} className="flex items-start gap-3 px-3.5 py-2.5">
              <span aria-hidden="true" className="mt-px w-6 h-6 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <span className="flex-1 min-w-0 pt-0.5 text-sm text-slate-800 leading-relaxed">{text}</span>
              <button type="button" onClick={() => onRemove(i)} aria-label={`Remove objective ${i + 1}`} title="Remove" className="-my-1 -mr-1.5 shrink-0 w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#FEF3F2] hover:text-[#B42318]"><Trash2 className="w-[18px] h-[18px]" /></button>
            </li>
          ))}
        </ol>
      )}
      <div className="flex gap-2.5">
        <input
          id="new-objective"
          type="text"
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onAdd(); } }}
          placeholder="e.g. Add integers with unlike signs"
          className={`${field} flex-1 min-w-0`}
        />
        <button type="button" onClick={onAdd} disabled={!draft.trim()} className={btnOutline}><Plus className="w-4 h-4" />Add</button>
      </div>
    </div>
  );
}
