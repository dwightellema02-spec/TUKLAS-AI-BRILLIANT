import React from "react";
import { BarChart3, Box, Circle, PencilRuler, Percent, PieChart, Radical, Ruler, Shapes, Sigma, Superscript } from "lucide-react";

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const BY_TOPIC: Array<[RegExp, IconType | "ops" | "abs"]> = [
  [/percent/i, Percent],
  [/absolute/i, "abs"],
  [/fraction/i, PieChart],
  [/rational|number line/i, PencilRuler],
  [/square|cube|root|irrational/i, Radical],
  [/scientific|notation|exponent|power/i, Superscript],
  [/estimat|round|measure/i, Ruler],
  [/add|subtract|multipl|divi|operation|whole number/i, "ops"],
  [/integer|order|compar/i, BarChart3],
  [/\bsets?\b|venn|union|intersection/i, Circle],
  [/volume|solid|cylinder|pyramid|cone|cube/i, Box],
  [/angle|polygon|triangle|circle|quadrilateral|geometr/i, Shapes],
  [/data|graph|statistic|probab/i, BarChart3],
];
const FALLBACK: IconType[] = [Sigma, BarChart3, PencilRuler, PieChart, Percent];

/** A small picture for a lesson, picked from the words in its title. Decoration only. */
export function LessonIcon({ title, index = 0, muted = false, className = "" }: { title: string; index?: number; muted?: boolean; className?: string }) {
  const found = BY_TOPIC.find(([re]) => re.test(title))?.[1] ?? FALLBACK[index % FALLBACK.length];
  const color = muted ? "text-slate-400" : "text-[#2459B8]";
  if (found === "ops")
    return (
      <span aria-hidden="true" className={`grid grid-cols-2 place-items-center font-bold leading-none gap-x-1.5 gap-y-1 ${color} ${className}`} style={{ fontSize: 19 }}>
        <span>+</span><span>−</span><span>×</span><span>÷</span>
      </span>
    );
  if (found === "abs") return <span aria-hidden="true" className={`font-bold text-xl leading-none ${color} ${className}`}>|x|</span>;
  const Icon = found;
  return <span aria-hidden="true" className={`${color} ${className}`}><Icon className="w-8 h-8" strokeWidth={2.2} /></span>;
}
