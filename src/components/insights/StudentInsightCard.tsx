import React from "react";
import { BookOpen, Lightbulb, RotateCcw, Target } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/ui/MathText";
import type { MistakeAnalysisDTO, MistakeCategoryType } from "@/lib/ai/types";

export interface StudentInsightCardProps {
  insight: MistakeAnalysisDTO;
  onReviewLesson?: (lessonId?: string | null) => void;
  onPracticeAgain?: (skillId?: string | null) => void;
  className?: string;
}

const CATEGORY: Partial<Record<MistakeCategoryType, string>> = {
  CONCEPTUAL_MISUNDERSTANDING: "Concept Insight",
  SIGN_ERROR: "Sign Rule Practice",
  CALCULATION_ERROR: "Calculation Tip",
  PREREQUISITE_GAP: "Foundation Builder",
  APPLICATION_DIFFICULTY: "Word Problem Tip",
  INCONSISTENT_PERFORMANCE: "Execution Strategy",
  POSSIBLE_CARELESS_ERROR: "Review & Verify",
  QUESTION_TYPE_DIFFICULTY: "Format Guidance",
};

/** What the Mistake Analyzer found over several answers in one skill, and what to do about it. */
export function StudentInsightCard({ insight, onReviewLesson, onPracticeAgain, className = "" }: StudentInsightCardProps) {
  const { confidence } = insight;
  const sureness = confidence >= 0.8 ? "Clear pattern" : confidence >= 0.5 ? "Likely pattern" : "Early observation";
  return (
    <section aria-label="Learning insight" className={`bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5 text-left ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex items-start gap-3 min-w-0">
          <Lightbulb aria-hidden="true" className="w-6 h-6 mt-0.5 text-[#D97706] shrink-0" />
          <div className="min-w-0">
            <h3 className="text-[17px] font-bold text-tuklas-topbar leading-snug">{insight.skillTitle || insight.lessonTitle || "Learning Insight"}</h3>
            <p className="text-[13px] text-slate-500">{sureness} • {new Date(insight.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}</p>
          </div>
        </div>
        <span className="rounded-full bg-[#FDE9B8] text-[#92400E] px-3 py-1 text-[13px] font-medium">{CATEGORY[insight.category] ?? "Practice Insight"}</span>
      </div>

      <dl className="mt-3.5 grid sm:grid-cols-2 gap-2.5 text-[15px] text-slate-700">
        <div className="rounded-xl border border-[#F3D48B] bg-[#FFF8E6] px-3.5 py-3">
          <dt className="font-semibold text-tuklas-topbar">What We Noticed</dt>
          <dd className="mt-1 leading-relaxed">{insight.pattern || insight.observation}</dd>
        </div>
        <div className="rounded-xl border border-[#D9E2F5] bg-[#F5F8FF] px-3.5 py-3">
          <dt className="font-semibold text-tuklas-topbar flex items-center gap-2"><Target aria-hidden="true" className="w-4 h-4 text-tuklas-primary" />Suggested Practice</dt>
          <dd className="mt-1"><MathText content={insight.recommendation} /></dd>
        </div>
      </dl>

      {((insight.lessonId && onReviewLesson) || onPracticeAgain) && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {onPracticeAgain && <Button variant="primary" onClick={() => onPracticeAgain(insight.skillId)} className="min-h-[44px]"><RotateCcw aria-hidden="true" className="w-4 h-4" /><span>Practice Again</span></Button>}
          {insight.lessonId && onReviewLesson && <Button variant="outline" onClick={() => onReviewLesson(insight.lessonId)} className="min-h-[44px] border-[#B9CBF3]! text-tuklas-primary!"><BookOpen aria-hidden="true" className="w-4 h-4" /><span>Review Lesson</span></Button>}
        </div>
      )}
    </section>
  );
}
