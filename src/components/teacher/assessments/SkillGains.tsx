import React from "react";
import { tableWrap, td, th, tr } from "@/components/ui/styles";
import type { CompetencyInfo } from "@/lib/curriculum/competency-list";
import type { PrePostComparisonResult } from "@/lib/research/research-types";

export const oneDecimal = (n: number) => String(Number(n.toFixed(1)));
export const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${oneDecimal(Math.abs(n))}`;

/** How each skill changed from the pre-test to the post-test. Only skills that both tests measured are in the list. */
export function SkillGains({ skills, codeOf }: { skills: PrePostComparisonResult["skillBreakdown"]; codeOf?: (skillId: string) => CompetencyInfo | undefined }) {
  const widest = Math.max(50, ...skills.map((s) => Math.abs(s.pointChange)));
  return (
    <>
      <div className={tableWrap}>
        <table className="w-full sm:min-w-[640px]">
          <thead><tr><th className={th}>{codeOf ? "Skill and competency" : "Skill"}</th><th className={`${th} max-sm:px-2`}>Pre<span className="max-sm:hidden">-Score</span> (%)</th><th className={`${th} max-sm:px-2`}>Post<span className="max-sm:hidden">-Score</span> (%)</th><th className={`${th} max-sm:px-2`}>Gain</th><th className={`${th} w-[34%] max-sm:hidden`}>Growth</th></tr></thead>
          <tbody>
            {skills.map((s) => {
              const c = codeOf?.(s.skillId);
              const up = s.pointChange >= 0;
              return (
                <tr key={s.skillId} className={tr}>
                  <td className={td}><span className="block font-medium text-slate-900">{s.skillTitle}</span>{c && <span className="block text-[13px] text-slate-600" title={c.statement}>{c.code}</span>}</td>
                  <td className={`${td} max-sm:px-2`}>{oneDecimal(s.preAccuracy)}%</td>
                  <td className={`${td} max-sm:px-2`}>{oneDecimal(s.postAccuracy)}%</td>
                  <td className={`${td} max-sm:px-2 font-medium ${s.pointChange === 0 ? "" : up ? "text-[#15803D]!" : "text-[#B42318]!"}`}>{signed(s.pointChange)}%</td>
                  <td className={`${td} max-sm:hidden`}>
                    <span aria-hidden="true" className="flex items-center gap-2.5">
                      <span className="h-3.5 rounded-[4px]" style={{ width: `${Math.max(1, (Math.abs(s.pointChange) / widest) * 78)}%`, backgroundColor: s.pointChange === 0 ? "#94A3B8" : up ? "#22A05B" : "#DC2626" }} />
                      <span className={`text-[13px] font-medium ${s.pointChange === 0 ? "text-slate-700" : up ? "text-[#15803D]" : "text-[#B42318]"}`}>{signed(s.pointChange)}%</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-slate-600">Only skills that both tests measured. The gain is in percentage points. It shows what changed, not why it changed.</p>
    </>
  );
}
