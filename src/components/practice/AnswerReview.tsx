import React, { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export interface ReviewedAnswer {
  id: string;
  /** Shown after "Question n", for example its type. */
  detail?: string;
  prompt: string;
  isCorrect: boolean;
  /** Both answers as text the learner can read (see answerText). */
  yours: string;
  correct?: string;
  explanation?: string | null;
  /** The feedback the learner got with this answer. */
  note?: string;
}

/** Every question of a finished set or test, with the learner's answer, the right one and why. */
export function AnswerReview({ title, answers, className = "" }: { title: ReactNode; answers: ReviewedAnswer[]; className?: string }) {
  return (
    <section className={`bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5 ${className}`}>
      <h2 className="text-lg font-bold text-tuklas-topbar">{title}</h2>
      <ol className="mt-1 divide-y divide-[#E8EEFB]">
        {answers.map((a, i) => (
          <li key={a.id} className="py-4 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-600"><strong className="font-semibold text-tuklas-topbar">Question {i + 1}</strong>{a.detail && ` • ${a.detail}`}</p>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${a.isCorrect ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>
                {a.isCorrect ? <Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} /> : <X aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} />}
                {a.isCorrect ? "Correct" : "Incorrect"}
              </span>
            </div>
            <div className="mt-2 text-base"><MathText content={a.prompt} className="text-tuklas-topbar" /></div>
            <dl className="mt-3 grid sm:grid-cols-2 gap-2.5 text-[15px]">
              <div className="rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-3.5 py-2.5">
                <dt className="text-[13px] text-slate-600">Your answer</dt>
                <dd className="font-medium"><MathText content={a.yours} className="text-tuklas-topbar" /></dd>
              </div>
              {a.correct && (
                <div className="rounded-xl border border-[#BBE7CA] bg-[#F0FBF4] px-3.5 py-2.5">
                  <dt className="text-[13px] text-[#1F7A43]">Correct answer</dt>
                  <dd className="font-medium"><MathText content={a.correct} className="text-tuklas-topbar" /></dd>
                </div>
              )}
            </dl>
            {a.note && <div className="mt-2.5 text-[15px]"><MathText content={a.note} /></div>}
            {a.explanation && <div className="mt-2.5 text-[15px]"><strong className="font-semibold text-tuklas-topbar">Explanation:</strong> <MathText content={a.explanation} /></div>}
          </li>
        ))}
      </ol>
    </section>
  );
}
