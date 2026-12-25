/** One look for the five RMA classifications: bar colour with a text colour that is readable on it, dot and pill. */
export interface RmaLevelStyle { bar: string; ink: string; dot: string; pill: string }

const STYLE: Record<string, RmaLevelStyle> = {
  "Highly Proficient": { bar: "#15803D", ink: "#FFFFFF", dot: "#16A34A", pill: "bg-[#DCFCE7] text-[#166534]" },
  Proficient: { bar: "#0F766E", ink: "#FFFFFF", dot: "#0D9488", pill: "bg-[#D5F5EE] text-[#0F5F57]" },
  "Nearly Proficient": { bar: "#FACC15", ink: "#422006", dot: "#EAB308", pill: "bg-[#FEF3C7] text-[#854D0E]" },
  "Low Proficient": { bar: "#FB923C", ink: "#431407", dot: "#F97316", pill: "bg-[#FFEDD5] text-[#9A3412]" },
  "Not Proficient": { bar: "#DC2626", ink: "#FFFFFF", dot: "#EF4444", pill: "bg-[#FEE2E2] text-[#991B1B]" },
};
/** A label that the school wrote differently. */
const AS_WRITTEN: RmaLevelStyle = { bar: "#CBD5E1", ink: "#0F172A", dot: "#64748B", pill: "bg-slate-100 text-slate-700" };

export const rmaLevelStyle = (level: string): RmaLevelStyle => STYLE[level] ?? AS_WRITTEN;
