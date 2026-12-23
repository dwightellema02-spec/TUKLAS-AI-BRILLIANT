import React, { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { btnOutline, btnPrimary, noteError, textarea } from "@/components/ui/styles";
import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import { decisionName, plainReason } from "@/lib/teacher/plain-names";
import type { AdaptiveRecommendationDTO, AdaptiveDecisionType, QuestionDifficulty } from "@/lib/adaptive/adaptive-types";

export interface TeacherAdaptiveOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: AdaptiveRecommendationDTO;
  studentId: string;
  onSuccess?: () => void;
}

const OVERRIDE_OPTIONS: Array<{ type: AdaptiveDecisionType; desc: string }> = [
  { type: "PRACTICE_SAME_DIFFICULTY", desc: "Keep practising at the current level." },
  { type: "PRACTICE_EASIER", desc: "Go back to basic questions to rebuild confidence." },
  { type: "PRACTICE_HARDER", desc: "Give the learner more challenging questions." },
  { type: "REMEDIATE", desc: "Go through the lesson and its guided examples again." },
  { type: "REVIEW_PREREQUISITE", desc: "Review an earlier lesson that this skill needs first." },
  { type: "TEACHER_REVIEW", desc: "Mark the learner for a personal talk in class." },
];

/** Lets the teacher replace the system's next step. The choice and its reason are saved with the recommendation. */
export function TeacherAdaptiveOverrideModal({ isOpen, onClose, recommendation, studentId, onSuccess }: TeacherAdaptiveOverrideModalProps) {
  const [selectedDecision, setSelectedDecision] = useState<AdaptiveDecisionType>(recommendation.decisionType);
  const [reason, setReason] = useState("");
  const [targetDifficulty, setTargetDifficulty] = useState<QuestionDifficulty>(recommendation.targetDifficulty || "MEDIUM");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please write the reason for this change.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/teacher/students/${studentId}/adaptive/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendationId: recommendation.id,
          overrideDecision: selectedDecision,
          reason: reason.trim(),
          targetDifficulty,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Your change could not be saved.");
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Your change could not be saved.");
    } finally {
      setSubmitting(false);
    }
  };

  const choice = (on: boolean) => `flex items-start gap-3 rounded-xl border px-4 py-3 cursor-pointer ${on ? "border-tuklas-primary bg-[#F1F5FE] ring-1 ring-tuklas-primary" : "border-[#D9E2F5] bg-white hover:border-tuklas-primary"}`;
  return (
    <Dialog
      wide
      testId="override-dialog"
      title="Change the Next Step"
      text={`Your choice replaces the system's recommendation${recommendation.skillTitle ? ` for "${recommendation.skillTitle}"` : ""} and is saved with your reason.`}
      onClose={onClose}
      footer={<>
        <button type="button" onClick={onClose} disabled={submitting} className={btnOutline}>Cancel</button>
        <button type="submit" form="override-form" disabled={submitting} className={btnPrimary}>{submitting ? "Saving..." : "Save Override"}</button>
      </>}
    >
      <form id="override-form" onSubmit={handleSubmit} className="space-y-5">
        <p className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3 text-sm text-slate-700 leading-snug"><b className="text-tuklas-topbar">Now: {decisionName(recommendation.decisionType)}.</b> {plainReason(recommendation.reason)}</p>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-tuklas-topbar">New next step</legend>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {OVERRIDE_OPTIONS.map((opt) => {
              const on = selectedDecision === opt.type;
              return (
                <label key={opt.type} className={choice(on)}>
                  <input type="radio" name="overrideDecision" required value={opt.type} checked={on} onChange={() => setSelectedDecision(opt.type)} className="mt-0.5 w-4 h-4 accent-tuklas-primary shrink-0" />
                  <span><span className="block text-sm font-semibold text-tuklas-topbar leading-snug">{decisionName(opt.type)}</span><span className="block mt-0.5 text-[13px] text-slate-600 leading-snug">{opt.desc}</span></span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-tuklas-topbar">Question difficulty</legend>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {(["EASY", "MEDIUM", "HARD"] as QuestionDifficulty[]).map((level) => (
              <label key={level} className={choice(targetDifficulty === level)}>
                <input type="radio" name="targetDifficulty" value={level} checked={targetDifficulty === level} onChange={() => setTargetDifficulty(level)} className="mt-0.5 w-4 h-4 accent-tuklas-primary shrink-0" />
                <span className="text-sm font-semibold text-tuklas-topbar leading-snug">{LEVEL_NAME[level]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="override-reason" className="block mb-1.5 text-sm font-semibold text-tuklas-topbar">Reason (required)</label>
          <textarea id="override-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Example: The learner solved these correctly on the board, so harder questions are fine." className={textarea} required />
        </div>
        {error && <p role="alert" className={noteError}>{error}</p>}
      </form>
    </Dialog>
  );
}
