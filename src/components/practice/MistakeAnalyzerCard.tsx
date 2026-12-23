import React from "react";
import { TriangleAlert } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import type { Slip } from "@/lib/practice/spot-slip";

export interface Mistake {
  /** The wrong answer in words. */
  answer: string;
  feedback: string;
  attemptNumber: number;
  maxAttempts: number;
  /** False when no try is left; the server then also sends the explanation and the right answer. */
  canRetry: boolean;
  explanation?: string;
  expected?: string;
  slip?: Slip | null;
}

const pill = "inline-block rounded-full bg-[#FDE9B8] text-[#92400E] px-3 py-1 text-[13px] font-medium leading-snug";

/** The amber card about a wrong answer: what was answered, which kind of mistake it looks like, and what to think about next. */
export function MistakeAnalyzerCard({ mistake, retrying }: { mistake: Mistake; retrying: boolean }) {
  const { slip, attemptNumber, maxAttempts, canRetry } = mistake;
  const retries = maxAttempts - 1;
  return (
    <section aria-label="Tuklas Mistake Analyzer" role="status" className="rounded-xl border border-[#F3D48B] bg-[#FFF8E6] p-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="flex items-center gap-2.5 text-base font-semibold text-tuklas-topbar">
          <TriangleAlert aria-hidden="true" className="w-5 h-5 text-[#D97706] shrink-0" />
          Tuklas Mistake Analyzer
        </h3>
        {slip && <span className={pill}>Error Spotted: {slip.label}</span>}
      </div>
      <div className="mt-2 space-y-1.5 text-[15px] text-slate-700">
        <MathText content={`${retrying ? "On your previous attempt, you answered" : "Not quite. You answered"} ${mistake.answer.includes("$") ? mistake.answer : `**${mistake.answer}**`}.${slip ? ` ${slip.note}` : ""}`} />
        {/* The question's own feedback; the standard sentence adds nothing once the mistake is named. */}
        {!(slip && /^Check your steps/.test(mistake.feedback)) && mistake.feedback && <MathText content={mistake.feedback} />}
        {slip && canRetry && <p><strong className="font-semibold text-tuklas-topbar">Think about it:</strong> {slip.question}</p>}
        {mistake.explanation && <div><strong className="font-semibold text-tuklas-topbar">How to solve it:</strong> <MathText content={mistake.explanation} /></div>}
        {mistake.expected && <div className="flex flex-wrap gap-x-1.5"><strong className="font-semibold text-tuklas-topbar">Correct answer:</strong> <MathText content={mistake.expected} /></div>}
      </div>
      <p className={`mt-3 ${pill}`}>{!canRetry ? "No tries left • Read this, then go on" : `Retry ${attemptNumber} of ${retries} • ${attemptNumber < retries ? "Give it another try!" : "Last try, take your time!"}`}</p>
    </section>
  );
}
