import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import type { AdaptiveRecommendationDTO, QuestionDifficulty } from "@/lib/adaptive/adaptive-types";

/** Plain names for the codes that the adaptive rules and the Mistake Analyzer store. Display only. */

/** "SOME_CODE" as "Some code", for a code without its own name. */
const words = (code: string) => { const t = code.replace(/_/g, " ").toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
const name = (list: Record<string, string>) => (code?: string | null) => (code ? list[code] ?? words(code) : "");

export const decisionName = name({
  REMEDIATE: "Review the Concept",
  REPEAT_LESSON: "Repeat the Lesson",
  PRACTICE_EASIER: "Practice Easier Questions",
  PRACTICE_SAME_DIFFICULTY: "Keep the Same Difficulty",
  PRACTICE_HARDER: "Move to Harder Questions",
  REVIEW_PREREQUISITE: "Review an Earlier Skill",
  CONTINUE: "Continue the Learning Path",
  RETRY: "Try Again",
  TEACHER_REVIEW: "One-on-One With the Teacher",
  INSUFFICIENT_EVIDENCE: "Starting Point",
});

export const recommendationStatus = name({ ACTIVE: "Active", COMPLETED: "Completed", DISMISSED: "Dismissed", EXPIRED: "Expired", SUPERSEDED: "Replaced" });

export const recommendationSource = name({ RULE_ENGINE: "Adaptive rules", AI_ASSISTED: "Adaptive rules, explained with AI", TEACHER_OVERRIDE: "Set by a teacher" });

export const activityName = name({
  PRACTICE_SET: "Practice set",
  LESSON_REVIEW: "Lesson review",
  PREREQUISITE_LESSON: "Earlier lesson",
  AI_TUTOR_SESSION: "AI Tutor session",
  TEACHER_CONSULTATION: "Talk with the teacher",
  CONTINUE_PATH: "Next lesson",
});

export const mistakeName = name({
  CALCULATION_ERROR: "Calculation Error",
  CONCEPTUAL_MISUNDERSTANDING: "Concept Misunderstanding",
  PREREQUISITE_GAP: "Gap in an Earlier Skill",
  APPLICATION_DIFFICULTY: "Word Problem Difficulty",
  SIGN_ERROR: "Sign Error",
  PROCEDURAL_ERROR: "Wrong Steps or Order",
  READING_OR_INTERPRETATION_ERROR: "Reading Error",
  INCONSISTENT_PERFORMANCE: "Uneven Results",
  POSSIBLE_CARELESS_ERROR: "Possible Careless Error",
  QUESTION_TYPE_DIFFICULTY: "Question Type Difficulty",
  UNKNOWN: "Not Clear Yet",
});

export const triggerName = name({
  PRACTICE_COMPLETED: "after a practice set",
  TEACHER_REQUESTED: "when a teacher asked for it",
  N_NEW_ATTEMPTS: "after several new answers",
  SKILL_THRESHOLD_REACHED: "after enough answers on the skill",
});

const ruleName = name({
  RULE_RMA_STARTING_POINT: "RMA starting point",
  RULE_INSUFFICIENT_EVIDENCE: "Few answers yet",
  RULE_PREREQUISITE_GAP: "Weak earlier skill",
  RULE_CONCEPTUAL_REMEDIATION: "Repeated concept or sign mistakes",
  RULE_PRACTICE_EASIER: "Below 60% correct",
  RULE_PRACTICE_SAME_DIFFICULTY: "60% to 84% correct",
  RULE_PRACTICE_HARDER: "85% or more correct",
  RULE_CONTINUE_PATH: "Ready for the next lesson",
});

const trendName = name({ IMPROVING: "Improving", DECLINING: "Going down", STABLE: "Steady", INSUFFICIENT_DATA: "Not enough answers yet" });

export const levelName = (level?: string | null) => (level ? LEVEL_NAME[level as QuestionDifficulty] ?? words(level) : "");

/** Server sentences name the difficulty in capitals ("Starting at EASY questions"). */
export const plainReason = (text: string) => text.replace(/\b(EASY|MEDIUM|HARD)\b/g, (w) => w.toLowerCase());

/** "Attempts: 4 | Accuracy: 50% | Trend: STABLE | … | Rule: RULE_X" as pairs of a name and a value. */
export function evidenceFacts(summary?: string | null): Array<[string, string]> {
  const facts: Array<[string, string]> = [];
  for (const part of (summary ?? "").split("|")) {
    const cut = part.indexOf(":");
    if (cut < 0) { if (part.trim()) facts.push(["Note", plainReason(part.trim())]); continue; }
    const key = part.slice(0, cut).trim(), value = part.slice(cut + 1).trim();
    if (key === "Attempts") facts.push(["Answers", value]);
    else if (key === "Trend") facts.push(["Trend", trendName(value)]);
    else if (key === "Hints") { if (value !== "0") facts.push(["Hints used", value]); }
    else if (key === "Primary Mistake") facts.push(["Main mistake", value === "None" ? "None" : mistakeName(value)]);
    else if (key === "Rule") facts.push(["Rule used", ruleName(value)]);
    else if (key === "RMA") facts.push(["RMA", plainReason(value).replace(" start ", ", start ")]);
    else facts.push([key, value]);
  }
  return facts;
}

/** What the recommendation asks the learner to do. The stored record keeps the title in its metadata, sometimes as text. */
export function activityTitle(rec: AdaptiveRecommendationDTO): string {
  if (rec.recommendedActivityTitle) return rec.recommendedActivityTitle;
  let meta: any = rec.metadata;
  if (typeof meta === "string") { try { meta = JSON.parse(meta); } catch { meta = null; } }
  return meta?.activityTitle || activityName(rec.recommendedActivityType);
}
