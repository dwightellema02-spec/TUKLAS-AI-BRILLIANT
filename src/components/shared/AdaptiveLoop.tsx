import React from "react";
import { ArrowRight, CircleX } from "lucide-react";

/** The six steps every lesson and practice set follows. */
export const LOOP_STEPS = ["Learn", "Think", "Answer", "Feedback", "Understand the Mistake", "Next Step"];

/** Small picture for each step, as drawn in the screen guide. */
export function StepIcon({ index, className = "" }: { index: number; className?: string }) {
  if (index === 4) return <CircleX aria-hidden="true" className={`w-[1.15em] h-[1.15em] text-red-500 ${className}`} />;
  if (index === 5) return <ArrowRight aria-hidden="true" className={`w-[1.15em] h-[1.15em] text-mastery-mastered ${className}`} strokeWidth={2.4} />;
  return (
    <span aria-hidden="true" className={`leading-none ${className}`}>
      {["📘", "💡", "✏️", "💬"][index]}
    </span>
  );
}

/** The bar that sits on the home page picture: a small tab with the title, then the six steps in a row. It fills the height it is given. */
export function AdaptiveLoopStrip({ title = "The Adaptive Loop:", steps = LOOP_STEPS }: { title?: string; steps?: string[] }) {
  return (
    <div className="relative flex-1 flex flex-col">
      <div className="self-start bg-white/85 backdrop-blur-md rounded-t-xl px-3 pt-2 pb-1 text-[11px] sm:text-xs font-semibold text-tuklas-primary uppercase tracking-wide border border-b-0 border-white/90">
        {title}
      </div>
      <ol className="flex-1 bg-white/85 backdrop-blur-md rounded-b-xl rounded-tr-xl border border-white/90 shadow-sm px-3 py-2 min-[1400px]:py-2.5 flex flex-wrap items-center justify-start lg:justify-between gap-x-2 lg:gap-x-1 min-[1400px]:gap-x-2 gap-y-1.5 text-[11px] lg:text-[10px] xl:text-[10.5px] min-[1400px]:text-xs 2xl:text-[13px] font-bold text-slate-900 uppercase">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 lg:gap-1.5 min-[1400px]:gap-2">
            {i > 0 && <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <StepIcon index={i} className="text-[1.25em] shrink-0" />
              {s}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
