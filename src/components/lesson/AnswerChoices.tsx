import React, { ReactNode } from "react";
import { AlertCircle, Check, CheckCircle2, RefreshCw } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { Button } from "@/components/ui/Button";

/** The choices of a checkpoint or question: one round button per choice, lettered A, B, C, D. */
export function AnswerChoices({
  name,
  labelledBy,
  options,
  selected,
  submitted,
  disabled,
  isAnswer,
  onSelect,
}: {
  name: string;
  labelledBy: string;
  options: string[];
  selected: string;
  submitted: boolean;
  disabled: boolean;
  /** Says which choice may be marked as right (only known after a correct answer, or in the teacher's preview). */
  isAnswer: (option: string) => boolean;
  onSelect: (option: string) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="space-y-1 -mx-2.5">
      {options.map((opt, i) => {
        const on = selected === opt;
        const look = !submitted
          ? `border-transparent ${on ? "bg-[#EAF1FE]" : "hover:bg-[#F5F8FF]"}`
          : isAnswer(opt)
            ? "border-emerald-500 bg-emerald-50 font-semibold"
            : on
              ? "border-red-400 bg-red-50"
              : "border-transparent";
        return (
          <label key={i} className={`flex items-start gap-3 rounded-xl border px-2.5 py-2 text-[15px] sm:text-base text-tuklas-topbar transition-colors ${disabled || submitted ? "" : "cursor-pointer"} ${look}`}>
            <span className="relative shrink-0 w-[22px] h-[22px] mt-px">
              <input
                type="radio"
                name={name}
                value={opt}
                checked={on}
                disabled={submitted || disabled}
                onChange={() => onSelect(opt)}
                className="peer appearance-none block w-[22px] h-[22px] rounded-full border-2 border-[#A9B8D6] bg-white checked:border-tuklas-primary checked:bg-tuklas-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tuklas-accent-blue"
              />
              <Check aria-hidden="true" strokeWidth={3.5} className="absolute inset-0 m-auto w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
            </span>
            <span className="shrink-0">{String.fromCharCode(65 + (i % 26))})</span>
            <span className="flex-1 min-w-0"><MathText content={opt} className="text-tuklas-topbar" /></span>
          </label>
        );
      })}
    </div>
  );
}

/** What the learner sees after checking an answer. */
export function AnswerFeedback({ correct, title, text, onRetry }: { correct: boolean; title: string; text: string; onRetry?: () => void }) {
  const Icon = correct ? CheckCircle2 : AlertCircle;
  return (
    <div className="space-y-3">
      <div role="status" className={`p-3.5 rounded-xl border flex items-start gap-3 ${correct ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-300"}`}>
        <Icon aria-hidden="true" className={`w-5 h-5 shrink-0 mt-0.5 ${correct ? "text-emerald-600" : "text-amber-600"}`} />
        <div className="min-w-0 text-[15px]">
          <span className="font-bold text-tuklas-topbar block">{title}</span>
          <MathText content={text} />
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="min-h-[44px]">
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </Button>
      )}
    </div>
  );
}

/** The blue button of a question, with the link to the tutor beside it. */
export function SubmitRow({ pending, disabled, error, onSubmit, onAskHint, children }: { pending: boolean; disabled: boolean; error: string | null; onSubmit: () => void; onAskHint?: () => void; children?: ReactNode }) {
  return (
    <div className="space-y-2">
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Button variant="primary" disabled={disabled} onClick={onSubmit} className="min-h-[46px] px-6! text-base! font-semibold!">
          <span>{pending ? "Checking..." : "Submit Answer"}</span>
        </Button>
        {onAskHint && (
          <button type="button" onClick={onAskHint} className="py-2 text-sm font-medium text-slate-600 hover:text-tuklas-primary hover:underline">
            Ask AI Tutor for a hint
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
