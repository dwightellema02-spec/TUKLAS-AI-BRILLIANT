import React from "react";
import { ArrowRight, RotateCcw, Sparkles, X } from "lucide-react";
import type { AdaptiveRecommendationDTO, AdaptiveDecisionType, QuestionDifficulty } from "@/lib/adaptive/adaptive-types";

export interface AdaptiveRecommendationCardProps {
  recommendation: AdaptiveRecommendationDTO;
  onStartActivity?: (rec: AdaptiveRecommendationDTO) => void;
  onAskTutor?: (rec: AdaptiveRecommendationDTO) => void;
  onDismiss?: (recommendationId: string) => void;
  onRefresh?: () => void;
  loading?: boolean;
  className?: string;
}

const DECISION: Record<string, string> = {
  PRACTICE_HARDER: "Advance Challenge",
  PRACTICE_EASIER: "Foundational Practice",
  REVIEW_PREREQUISITE: "Review Prerequisite",
  REMEDIATE: "Concept Remediation",
  PRACTICE_SAME_DIFFICULTY: "Keep Practicing",
};

/** Learner-friendly names for the three question difficulties. */
export const LEVEL_NAME: Record<QuestionDifficulty, string> = { EASY: "Guided Level", MEDIUM: "Standard Level", HARD: "Challenge Level" };

/** Small number line used as the picture of the next step. */
function NumberLineIcon() {
  return (
    <span aria-hidden="true" className="w-[52px] h-[52px] rounded-lg bg-[#DCE8FF] text-tuklas-primary flex items-center justify-center shrink-0">
      <svg viewBox="0 0 44 30" className="w-10 h-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11h38M6 8l-3 3 3 3M38 8l3 3-3 3M12 7v8M22 7v8M32 7v8" />
        <text x="12" y="27" fontSize="10" stroke="none" fill="currentColor" textAnchor="middle" fontWeight="600">0</text>
        <text x="32" y="27" fontSize="10" stroke="none" fill="currentColor" textAnchor="middle" fontWeight="600">1</text>
      </svg>
    </span>
  );
}

/** "Your Next Step (Adaptive)": what the adaptive rules suggest now, and why. */
export function AdaptiveRecommendationCard({
  recommendation,
  onStartActivity,
  onAskTutor,
  onDismiss,
  onRefresh,
  loading = false,
  className = "",
}: AdaptiveRecommendationCardProps) {
  const { decisionType, targetDifficulty, explanation } = recommendation;
  const practice = recommendation.recommendedActivityType === "PRACTICE_SET" || !recommendation.lessonId;
  const topic = recommendation.skillTitle || recommendation.lessonTitle || "Recommended step";
  const title = `${practice ? "Practice" : "Lesson"}: ${topic}${practice && targetDifficulty ? ` (${LEVEL_NAME[targetDifficulty]})` : ""}`;
  const activity = recommendation.recommendedActivityTitle || explanation?.nextStep;
  const iconButton = "w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-tuklas-primary hover:bg-[#EEF3FF] disabled:opacity-50";

  return (
    <section aria-label="Your next step" className={`bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5 min-w-0 flex flex-col @container ${className}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
        <h2 className="flex items-center gap-2.5 text-[17px] sm:text-lg font-bold text-tuklas-topbar mr-auto">
          <Sparkles aria-hidden="true" className="w-[22px] h-[22px] text-tuklas-primary" />
          Your Next Step (Adaptive)
        </h2>
        <span className="rounded-full bg-[#E3ECFD] text-tuklas-primary text-xs font-medium px-3 py-1">Adaptive Recommendation</span>
        <span className="flex items-center gap-0.5">
          {onRefresh && (
            <button type="button" onClick={onRefresh} disabled={loading} title="Recalculate recommendation" aria-label="Recalculate recommendation" className={iconButton}>
              <RotateCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          )}
          {onDismiss && (
            <button type="button" onClick={() => onDismiss(recommendation.id)} title="Dismiss recommendation" aria-label="Dismiss recommendation" className={iconButton}>
              <X className="w-4 h-4" />
            </button>
          )}
        </span>
      </div>

      <div className="flex items-start gap-3.5">
        <NumberLineIcon />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-tuklas-topbar leading-snug">{title}</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {DECISION[decisionType as AdaptiveDecisionType] ?? DECISION.PRACTICE_SAME_DIFFICULTY}
            {activity ? ` • ${activity}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-3 text-sm text-slate-700 leading-relaxed space-y-1.5 flex-1">
        <p>{explanation?.message || recommendation.reason}</p>
        {explanation?.reason && (
          <p className="text-[13px] text-slate-600"><span className="font-semibold text-slate-800">Why: </span>{explanation.reason}</p>
        )}
        {explanation?.encouragement && <p className="text-[13px] font-medium text-emerald-700">{explanation.encouragement}</p>}
      </div>

      <div className="mt-4 flex flex-col @min-[370px]:flex-row gap-2.5">
        {onStartActivity && (
          <button type="button" onClick={() => onStartActivity(recommendation)} className="@min-[370px]:flex-1 h-11 shrink-0 px-5 rounded-lg border-[1.5px] border-tuklas-primary text-tuklas-primary bg-white hover:bg-tuklas-primary hover:text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors">
            {practice ? "Start Practice" : "Open Lesson"} <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </button>
        )}
        {onAskTutor && (
          <button type="button" onClick={() => onAskTutor(recommendation)} className="h-11 px-5 rounded-lg text-tuklas-primary hover:bg-[#EEF3FF] text-sm font-semibold flex items-center justify-center gap-2">
            <Sparkles aria-hidden="true" className="w-4 h-4" /> Ask AI Tutor
          </button>
        )}
      </div>
    </section>
  );
}
