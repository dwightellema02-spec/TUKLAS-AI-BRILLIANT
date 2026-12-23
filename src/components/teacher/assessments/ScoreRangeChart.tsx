import React from "react";
import { SCORE_RANGES } from "@/lib/teacher/comparison";

const people = (n: number) => `${n} learner${n === 1 ? "" : "s"}`;
/** Round steps for the scale, so that it has about four lines. */
const stepFor = (max: number) => [1, 2, 5, 10, 20, 50, 100].find((s) => max / s <= 5) ?? 200;

/** Learners per score range, pre-test (light) beside post-test (solid). Every bar has its number, and the same data is there as a table. */
export function ScoreRangeChart({ pre, post }: { pre: number[]; post: number[] }) {
  const max = Math.max(1, ...pre, ...post);
  const step = stepFor(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const bar = (n: number, i: number, test: "Pre-Test" | "Post-Test") => {
    const r = SCORE_RANGES[i];
    return (
      <div className="flex-1 max-w-[62px] h-full flex flex-col justify-end items-center" title={`${test}, ${r.label}: ${people(n)}`}>
        <span className="text-sm font-medium text-tuklas-topbar leading-none mb-1.5">{n}</span>
        <div className="w-full rounded-t-[4px]" style={{ height: `${(n / top) * 100}%`, minHeight: n > 0 ? 3 : 0, backgroundColor: test === "Pre-Test" ? r.light : r.color, boxShadow: test === "Pre-Test" && n > 0 ? `inset 0 0 0 1.5px ${r.color}` : undefined }} />
      </div>
    );
  };
  return (
    <figure>
      <div role="img" aria-label={`Learners per score range. ${SCORE_RANGES.map((r, i) => `${r.label}: pre-test ${pre[i]}, post-test ${post[i]}`).join(". ")}.`} className="flex gap-2.5">
        <div aria-hidden="true" className="relative w-6 h-[170px] mt-6 shrink-0 text-[13px] text-slate-600">
          {ticks.map((t) => <span key={t} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(t / top) * 100}%` }}>{t}</span>)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="relative h-[170px] mt-6">
            {ticks.map((t) => <span key={t} aria-hidden="true" className={`absolute inset-x-0 border-t ${t === 0 ? "border-[#94A3B8]" : "border-dashed border-[#D3DCEE]"}`} style={{ bottom: `${(t / top) * 100}%` }} />)}
            <div className="absolute inset-0 flex">
              {SCORE_RANGES.map((r, i) => <div key={r.label} className="flex-1 flex justify-center gap-1 sm:gap-1.5 px-1 sm:px-3">{bar(pre[i], i, "Pre-Test")}{bar(post[i], i, "Post-Test")}</div>)}
            </div>
          </div>
          <div aria-hidden="true" className="flex mt-2">{SCORE_RANGES.map((r) => <span key={r.label} className="flex-1 text-center text-[12px] sm:text-sm text-slate-700">{r.label}</span>)}</div>
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-sm text-slate-700">
        <span className="flex items-center gap-2"><span aria-hidden="true" className="w-4 h-3 rounded-[3px] bg-slate-200 shadow-[inset_0_0_0_1.5px_#64748B]" />Pre-Test (light bars)</span>
        <span className="flex items-center gap-2"><span aria-hidden="true" className="w-4 h-3 rounded-[3px] bg-slate-500" />Post-Test (solid bars)</span>
      </figcaption>
      <details className="mt-2 text-sm text-slate-700">
        <summary className="cursor-pointer w-fit mx-auto py-1 font-semibold text-tuklas-accent-blue hover:underline">Show as a table</summary>
        <table className="mt-2 mx-auto text-sm">
          <thead><tr className="text-left text-slate-600"><th className="py-1 pr-6 font-semibold">Score</th><th className="py-1 pr-6 font-semibold">Pre-Test</th><th className="py-1 font-semibold">Post-Test</th></tr></thead>
          <tbody>{SCORE_RANGES.map((r, i) => <tr key={r.label} className="border-t border-[#E8EEFB]"><td className="py-1 pr-6">{r.label}</td><td className="py-1 pr-6">{people(pre[i])}</td><td className="py-1">{people(post[i])}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
