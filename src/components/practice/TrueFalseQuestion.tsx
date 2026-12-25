import React from "react";
import { Check, X } from "lucide-react";
import { VERDICT_BOX, Verdict } from "./TypedAnswer";

export interface TrueFalseQuestionProps {
  value: boolean | null;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  verdict?: Verdict;
}

export function TrueFalseQuestion({ value, onChange, disabled = false, verdict = null }: TrueFalseQuestionProps) {
  return (
    <div className="grid grid-cols-2 gap-3 max-w-md" role="radiogroup" aria-label="True or False">
      {[true, false].map((option) => {
        const isSelected = value === option;
        const Icon = option ? Check : X;
        return (
          <button
            key={String(option)}
            type="button"
            role="radio"
            aria-checked={isSelected}
            data-testid={`tf-${option}`}
            disabled={disabled}
            onClick={() => onChange(option)}
            className={`h-14 px-4 rounded-xl border flex items-center justify-center gap-2.5 text-base font-semibold text-tuklas-topbar transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-accent-blue focus-visible:ring-offset-1 ${
              isSelected ? (verdict ? VERDICT_BOX[verdict] : "border-tuklas-primary bg-[#EAF1FE]") : `border-[#D9E2F5] bg-white ${disabled ? "opacity-70" : "hover:border-[#A9C3F7] hover:bg-[#F7F9FF]"}`
            }`}
          >
            <span aria-hidden="true" className={`w-7 h-7 rounded-full flex items-center justify-center ${isSelected ? "bg-tuklas-primary text-white" : "bg-slate-100 text-slate-500"}`}><Icon className="w-4 h-4" strokeWidth={2.6} /></span>
            {option ? "True" : "False"}
          </button>
        );
      })}
    </div>
  );
}
