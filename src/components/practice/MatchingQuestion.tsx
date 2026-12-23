import React from "react";
import { ArrowRight } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { asMath } from "@/lib/practice/answer-text";

export interface MatchingQuestionProps {
  leftItems: string[];
  rightOptions: string[];
  value: Record<string, string>; // { [left]: selectedRight }
  onChange: (val: Record<string, string>) => void;
  disabled?: boolean;
}

export function MatchingQuestion({ leftItems = [], rightOptions = [], value = {}, onChange, disabled = false }: MatchingQuestionProps) {
  return (
    <div>
      <p className="mb-2 text-[15px] font-medium text-tuklas-topbar">Choose the partner of each item:</p>
      <div className="space-y-2">
        {leftItems.map((left, idx) => (
          <div key={idx} className="px-3.5 py-2 rounded-xl border border-[#D9E2F5] bg-white flex items-center gap-3">
            <span aria-hidden="true" className="w-7 h-7 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] flex items-center justify-center font-semibold shrink-0">{idx + 1}</span>
            <span className="flex-1 min-w-0 text-base font-medium"><MathText content={asMath(left)} className="text-tuklas-topbar" /></span>
            <ArrowRight aria-hidden="true" className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              aria-label={`Match for ${left}`}
              value={value[left] || ""}
              onChange={(e) => !disabled && onChange({ ...value, [left]: e.target.value })}
              disabled={disabled}
              className="w-36 sm:w-52 h-11 px-3 rounded-lg border border-[#A9B8D6] bg-white text-tuklas-topbar text-[15px] focus:outline-none focus:border-tuklas-primary focus:ring-4 focus:ring-[#DCE8FF] disabled:bg-slate-50 disabled:opacity-100"
            >
              <option value="">Select…</option>
              {rightOptions.map((opt, oIdx) => <option key={oIdx} value={opt}>{opt}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
