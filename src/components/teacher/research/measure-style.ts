import { RESEARCH_CONFIG } from "@/lib/research/research-config";
import type { ResearchMetricLevel, StudentResearchProfile } from "@/lib/research/research-types";

const L = RESEARCH_CONFIG.levels;
const pct = (n: number) => Math.round(n * 100);

/** The five levels of a measure: name, range and colours. `track` is the light part of the bar. */
export const MEASURE_LEVEL: Record<ResearchMetricLevel, { label: string; range: string; pill: string; bar: string; track: string }> = {
  HIGH: { label: "High", range: `${pct(L.highMin)}% and up`, pill: "bg-[#DCFCE7] text-[#166534]", bar: "#16A34A", track: "#D6F2DF" },
  PROFICIENT: { label: "Proficient", range: `${pct(L.proficientMin)}–${pct(L.proficientMax)}%`, pill: "bg-[#CCFBF1] text-[#115E59]", bar: "#0D9488", track: "#D0EEEB" },
  DEVELOPING: { label: "Developing", range: `${pct(L.developingMin)}–${pct(L.developingMax)}%`, pill: "bg-[#FEF3C7] text-[#92400E]", bar: "#D97706", track: "#FBE7C6" },
  LOW: { label: "Low", range: `Below ${pct(L.developingMin)}%`, pill: "bg-[#FFEDD5] text-[#9A3412]", bar: "#EA580C", track: "#FDE0CF" },
  INSUFFICIENT_EVIDENCE: { label: "Too few answers", range: "", pill: "bg-[#E8ECF4] text-slate-700", bar: "#94A3B8", track: "#E8ECF4" },
};

const T = RESEARCH_CONFIG.thresholds;
const W = RESEARCH_CONFIG.understandingWeights;

type MeasureKey = keyof StudentResearchProfile["metrics"];

/**
 * What each measure is, in the order they are shown. The numbers come from the same settings that the calculation uses.
 * The limits are said openly, because a study may quote these measures: see src/lib/research/{understanding,application,consistency}.ts.
 */
export const MEASURES: Array<{ key: MeasureKey; label: string; needs: number; of: string; how: string }> = [
  { key: "accuracy", label: "Accuracy", needs: T.minAttemptsForAccuracy, of: "answers", how: "Right answers divided by all answers." },
  { key: "understanding", label: "Understanding", needs: T.minAttemptsForUnderstanding, of: "answers", how: `Right answers without asking for help (${pct(W.baseAccuracyWeight)}%), lesson checkpoints (${pct(W.checkpointWeight)}%), kinds of questions tried (${pct(W.transferVarietyWeight)}%) and concept mistakes (${pct(W.misconceptionPenaltyWeight)}%). Mistakes are not linked to single answers yet, so everyone gets the last part in full.` },
  { key: "application", label: "Application", needs: T.minAttemptsForApplication, of: "answers to application questions", how: "Right answers on questions marked as application or higher-order questions. The question form cannot mark them yet, so this measure stays empty." },
  { key: "consistency", label: "Consistency", needs: T.minAttemptsForConsistency, of: "answers", how: "How steady the results stay, right or wrong (60%), the longest run of right answers (20%) and accuracy (20%)." },
];
