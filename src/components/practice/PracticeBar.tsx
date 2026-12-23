import React from "react";
import { Check, Minus } from "lucide-react";
import { LOOP_STEPS } from "@/components/shared/AdaptiveLoop";
import { PageBar } from "@/components/shared/shell/PageBar";

/** Where the learner is in the adaptive loop: reading the question, answering, looking at a mistake, or done with it. */
export type LoopPlace = "THINK" | "ANSWER" | "MISTAKE" | "NEXT";
const INDEX: Record<LoopPlace, number> = { THINK: 1, ANSWER: 2, MISTAKE: 4, NEXT: 5 };

/**
 * The top bar of a practice set: its name and the six steps of the adaptive loop. The steps stand beside the title when there is
 * room, under it when there is less, and on a phone only the current step shows its name.
 */
export function PracticeBar({ term, place, noMistake = false }: { term?: string; place: LoopPlace; noMistake?: boolean }) {
  const at = INDEX[place];
  return (
    <PageBar>
      <div className="@container">
        <div className="flex flex-col gap-1.5 @min-[800px]:flex-row @min-[800px]:items-center @min-[800px]:justify-between @min-[800px]:gap-4">
          <div className="min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1 @min-[800px]:flex-col @min-[800px]:items-start">
            <p className="text-[17px] lg:text-lg font-semibold text-tuklas-topbar leading-tight">Practice Sets <span className="text-slate-400">•</span> Grade 7 Mathematics</p>
            {term && <span className="max-sm:hidden rounded-lg bg-[#EEF1FA] text-slate-600 text-xs font-medium px-2.5 py-0.5 whitespace-nowrap">DepEd MATATAG {term}</span>}
          </div>
          <ol aria-label="Steps of the adaptive loop" className="flex items-center @min-[800px]:items-start shrink-0">
            {LOOP_STEPS.map((name, i) => {
              const skipped = noMistake && i === 4 && at > 4;
              const done = i < at && !skipped;
              const active = i === at;
              return (
                <li key={name} aria-current={active ? "step" : undefined} className="relative flex items-center @min-[800px]:flex-col @min-[800px]:w-[82px]">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className={`h-0.5 rounded-full mx-0.5 w-2.5 @min-[620px]:mx-1 @min-[620px]:w-4 @min-[800px]:absolute @min-[800px]:mx-0 @min-[800px]:top-[8px] @min-[800px]:w-[54px] @min-[800px]:right-[calc(50%+14px)] ${
                        done ? "bg-[#2E9B57]" : active ? "bg-tuklas-primary" : "bg-[#D3DBEE]"
                      }`}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] rounded-full shrink-0 flex items-center justify-center ${
                      done ? "bg-[#2E9B57] text-white" : active ? "border-2 border-tuklas-primary" : "border-2 border-[#CBD5EA] text-slate-400"
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" strokeWidth={3.5} /> : active ? <span className="w-2 h-2 rounded-full bg-tuklas-primary" /> : skipped ? <Minus className="w-2.5 h-2.5" strokeWidth={3} /> : null}
                  </span>
                  <span
                    className={`ml-1.5 text-[10.5px] uppercase leading-[1.15] whitespace-nowrap @min-[800px]:ml-0 @min-[800px]:mt-1.5 @min-[800px]:text-center @min-[800px]:whitespace-normal ${
                      active ? "font-bold text-tuklas-primary" : `font-medium max-sm:sr-only ${done ? "text-[#1F7A43]" : "text-slate-500"}`
                    }`}
                  >
                    {name}
                    {done && <span className="sr-only"> (done)</span>}
                    {skipped && <span className="sr-only"> (not needed)</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </PageBar>
  );
}
