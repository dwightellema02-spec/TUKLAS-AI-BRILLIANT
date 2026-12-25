import React from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import type { Hint } from "@/lib/practice/use-hints";

/** The hints opened so far, newest open. Each one can be folded away. */
export function HintCards({ hints, loading, error }: { hints: Hint[]; loading: boolean; error: string | null }) {
  if (!hints.length && !loading && !error) return null;
  return (
    <div role="status" className="space-y-2.5">
      {hints.map((hint, i) => (
        <details key={`${i}-${hints.length === i + 1}`} open={i === hints.length - 1} className="group/hint rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-4 py-3 sm:px-5">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center gap-2.5 text-base font-semibold text-tuklas-topbar">
            <Lightbulb aria-hidden="true" className="w-5 h-5 text-tuklas-primary shrink-0" />
            <span className="flex-1">Hint {i + 1}</span>
            <ChevronDown aria-hidden="true" className="w-5 h-5 text-slate-500 transition-transform group-open/hint:rotate-180" />
          </summary>
          <div className="mt-1.5 pl-[30px] space-y-1 text-[15px]">
            <MathText content={hint.text} />
            {hint.question && <MathText content={hint.question} className="text-tuklas-topbar font-medium" />}
          </div>
        </details>
      ))}
      {loading && <p className="flex items-center gap-2.5 rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-4 py-3 sm:px-5 text-[15px] text-slate-600"><Lightbulb aria-hidden="true" className="w-5 h-5 text-tuklas-primary animate-pulse" />Getting your hint…</p>}
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    </div>
  );
}
