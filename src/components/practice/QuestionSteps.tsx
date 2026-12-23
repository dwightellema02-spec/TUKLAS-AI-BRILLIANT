import React from "react";
import { Check, Play, TriangleAlert } from "lucide-react";

export type Outcome = "right" | "missed";

/** One mark per question of the set: right, to review, the current one, or still to come. */
export function QuestionSteps({ total, current, outcomes }: { total: number; current: number; outcomes: Record<number, Outcome> }) {
  const step = `min(92px, 100% / ${total})`;
  return (
    // The row is shifted so that the first mark, not its column, lines up with the title above it.
    <ol aria-label="Questions of this set" className="grid" style={{ gridTemplateColumns: `repeat(${total}, ${step})`, marginLeft: `calc(11px - ${step} / 2)` }}>
      {Array.from({ length: total }, (_, i) => {
        const outcome = outcomes[i];
        const here = i === current;
        const amber = outcome === "missed" || (i > 0 && outcomes[i - 1] === "missed" && (outcome || here));
        return (
          <li key={i} aria-current={here ? "step" : undefined} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-[10px] h-0.5 rounded-full w-[calc(100%-30px)] right-[calc(50%+15px)] ${amber ? "bg-[#E89A2B]" : here ? "bg-tuklas-primary" : outcome === "right" ? "bg-[#2E9B57]" : "bg-[#D3DBEE]"}`}
              />
            )}
            {outcome === "missed" ? (
              <TriangleAlert aria-hidden="true" className="w-[22px] h-[22px] text-[#D97706]" />
            ) : (
              <span aria-hidden="true" className={`w-[22px] h-[22px] rounded-full flex items-center justify-center ${outcome === "right" ? "bg-[#2E9B57] text-white" : here ? "bg-tuklas-primary text-white" : "border-2 border-[#CBD5EA] bg-white"}`}>
                {outcome === "right" ? <Check className="w-3.5 h-3.5" strokeWidth={3.5} /> : here ? <Play className="w-2.5 h-2.5 ml-px" fill="currentColor" /> : null}
              </span>
            )}
            <span className={`mt-1 text-[13px] leading-tight whitespace-nowrap ${i === 0 ? "self-start ml-[calc(50%-11px)]" : ""} ${outcome === "missed" ? "font-medium text-[#B45309]" : here ? "font-semibold text-tuklas-primary" : outcome === "right" ? "font-medium text-[#1F7A43]" : "text-slate-600"}`}>
              Q{i + 1}
              {outcome === "missed" ? <span className="max-sm:sr-only"> (Review)</span> : here ? <span className="max-sm:sr-only"> (Current)</span> : outcome === "right" ? <span className="sr-only"> (Correct)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
