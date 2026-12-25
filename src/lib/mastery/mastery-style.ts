import type { MasteryLevel } from "@/lib/mastery/mastery-types";

/** One look for the five mastery levels on every learner and teacher screen (docs/design/DESIGN_SYSTEM.md). */
export const MASTERY_ORDER: MasteryLevel[] = ["MASTERED", "PROFICIENT", "DEVELOPING", "LEARNING", "NOT_STARTED"];

export const MASTERY_STYLE: Record<MasteryLevel, { label: string; color: string; pill: string }> = {
  MASTERED: { label: "Mastered", color: "#16A34A", pill: "bg-[#DCFCE7] text-[#15803D]" },
  PROFICIENT: { label: "Proficient", color: "#0D9488", pill: "bg-[#CCFBF1] text-[#0F766E]" },
  DEVELOPING: { label: "Developing", color: "#D97706", pill: "bg-[#FEF3C7] text-[#B45309]" },
  LEARNING: { label: "Learning", color: "#EA580C", pill: "bg-[#FFEDD5] text-[#C2410C]" },
  NOT_STARTED: { label: "Not Started", color: "#94A3B8", pill: "bg-slate-100 text-slate-600" },
};

/**
 * One word for the whole learner: the level that most of the skills they have started are at. When two levels are tied the
 * lower one is shown, so the word never claims more than the skills do. With no skill started it is "Not Started".
 */
export function overallMastery(levels: MasteryLevel[]): MasteryLevel {
  const count = (l: MasteryLevel) => levels.filter((x) => x === l).length;
  let best: MasteryLevel = "NOT_STARTED";
  for (const l of ["LEARNING", "DEVELOPING", "PROFICIENT", "MASTERED"] as MasteryLevel[]) if (count(l) > 0 && count(l) > (best === "NOT_STARTED" ? 0 : count(best))) best = l;
  return best;
}
