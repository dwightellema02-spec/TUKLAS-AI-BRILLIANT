import React from "react";
import { MathText } from "@/components/ui/MathText";
import { asMath } from "@/lib/practice/answer-text";
import { VERDICT_BOX, Verdict } from "./TypedAnswer";

export interface MultipleChoiceQuestionProps {
  choices: Array<{ id: string; text: string }>;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  verdict?: Verdict;
}

export function MultipleChoiceQuestion({ choices, value, onChange, disabled = false, verdict = null }: MultipleChoiceQuestionProps) {
  return (
    <div className="space-y-2" role="radiogroup" aria-label="Choices">
      {choices.map((choice, index) => {
        const isSelected = value === (choice.id ?? choice.text);
        return (
          <button
            key={choice.id || index}
            type="button"
            role="radio"
            aria-checked={isSelected}
            data-testid={`choice-${choice.id}`}
            disabled={disabled}
            onClick={() => onChange(choice.id)}
            className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-accent-blue focus-visible:ring-offset-1 ${
              isSelected ? (verdict ? VERDICT_BOX[verdict] : "border-tuklas-primary bg-[#EAF1FE]") : `border-[#D9E2F5] bg-white ${disabled ? "opacity-70" : "hover:border-[#A9C3F7] hover:bg-[#F7F9FF]"}`
            }`}
          >
            <span className={`w-7 h-7 rounded-full border flex items-center justify-center text-[13px] font-semibold shrink-0 ${isSelected ? "bg-tuklas-primary border-tuklas-primary text-white" : "bg-white border-[#A9B8D6] text-slate-600"}`}>
              {String.fromCharCode(65 + (index % 26))}
            </span>
            <span className="text-[15px] sm:text-base flex-1 min-w-0"><MathText content={asMath(choice.text)} className="text-tuklas-topbar" /></span>
          </button>
        );
      })}
    </div>
  );
}
