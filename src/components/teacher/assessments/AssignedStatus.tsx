import React from "react";
import { Check, Clock3 } from "lucide-react";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { btnLink, tableWrap, td, th, tr } from "@/components/ui/styles";
import { assessmentTypeLabel } from "@/lib/assessment/type-label";
import type { AssessmentResults, TeacherAssessment } from "@/lib/teacher/use-assessments";

type Results = Record<string, AssessmentResults | "error">;

/** How many learners of this class finished the assessment, and their average. */
export function turnedIn(results: Results, id: string, learners: Set<string> | null) {
  const r = results[id];
  if (!r || r === "error" || !learners) return null;
  const mine = r.students.filter((s) => learners.has(s.studentId));
  const done = mine.filter((s) => s.scorePercent !== null);
  return { done: done.length, all: mine.length, average: done.length ? done.reduce((sum, s) => sum + s.scorePercent!, 0) / done.length : null };
}

function StatusPill({ count }: { count: { done: number; all: number } | null }) {
  if (!count) return <span className="inline-flex items-center h-7 px-2.5 rounded-full bg-slate-100 text-slate-600 text-[13px] font-medium">Loading</span>;
  if (count.all > 0 && count.done === count.all) return <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#D9F7E4] text-[#14713A] text-[13px] font-medium"><Check aria-hidden="true" className="w-3.5 h-3.5" />Completed</span>;
  if (count.done > 0) return <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#DDE9FE] text-[#1E40AF] text-[13px] font-medium"><Clock3 aria-hidden="true" className="w-3.5 h-3.5" />In progress</span>;
  return <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#E8ECF4] text-slate-700 text-[13px] font-medium"><Clock3 aria-hidden="true" className="w-3.5 h-3.5" />Waiting</span>;
}

/** Side card: the class's newest assessments and how many learners turned them in. */
export function AssignedStatusCard({ assigned, results, learners, onItems, onCompare, onShowAll }: { assigned: TeacherAssessment[]; results: Results; learners: Set<string> | null; onItems: (id: string) => void; onCompare: ((id: string) => (() => void) | null); onShowAll: () => void }) {
  return (
    <Panel>
      {assigned.length === 0 ? <p className="text-sm text-slate-600 leading-relaxed">Nothing is assigned to this class yet. Build an assessment, publish it, then assign it.</p> : (
        <ul className="divide-y divide-[#E3EAF8]">
          {assigned.slice(0, 3).map((a) => {
            const count = turnedIn(results, a.id, learners);
            const compare = onCompare(a.id);
            return (
              <li key={a.id} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-base font-semibold text-tuklas-topbar leading-snug">{a.title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{a.itemCount} item{a.itemCount === 1 ? "" : "s"} • {assessmentTypeLabel(a.type)}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                  <span className="flex items-center gap-2.5 text-sm text-slate-600"><StatusPill count={count} />{count && <span>{count.done}/{count.all} Turned in</span>}</span>
                  {compare ? <button type="button" onClick={compare} className={btnLink}>View Comparison Report</button> : <button type="button" onClick={() => onItems(a.id)} className={btnLink}>View Item Analysis</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {assigned.length > 3 && <div className="mt-3 pt-3 border-t border-[#E3EAF8]"><PanelLink onClick={onShowAll}>All {assigned.length} assigned</PanelLink></div>}
    </Panel>
  );
}

/** Tab: everything that is assigned to the class. */
export function AssignedTable({ assigned, results, learners, onItems, onAssign, className, classCount }: { assigned: TeacherAssessment[]; results: Results; learners: Set<string> | null; onItems: (id: string) => void; onAssign: (a: TeacherAssessment) => void; className: string; classCount: number }) {
  return (
    <Panel title={<>Assigned to {className || "your class"} <span className="font-medium text-slate-500">({assigned.length})</span></>} testId="assigned-table">
      {assigned.length === 0 ? <p className="rounded-xl border border-dashed border-[#C9D3EA] px-4 py-8 text-center text-sm text-slate-600">Nothing is assigned to this class yet.</p> : (
        <div className={tableWrap}>
          <table className="w-full min-w-[760px]">
            <thead><tr><th className={th}>Assessment</th><th className={th}>Kind</th><th className={th}>Items</th><th className={th}>Status</th><th className={th}>Turned in</th><th className={th}>Class average</th><th className={th}>Actions</th></tr></thead>
            <tbody>
              {assigned.map((a) => {
                const count = turnedIn(results, a.id, learners);
                return (
                  <tr key={a.id} className={tr}>
                    <td className={`${td} font-medium text-slate-900 min-w-[220px]`}>{a.title}</td>
                    <td className={`${td} whitespace-nowrap`}>{assessmentTypeLabel(a.type)}</td>
                    <td className={td}>{a.itemCount}</td>
                    <td className={td}><StatusPill count={count} /></td>
                    <td className={`${td} whitespace-nowrap`}>
                      {count ? <span className="flex items-center gap-2.5"><span aria-hidden="true" className="w-20 h-1.5 rounded-full bg-[#DCE5F7] overflow-hidden"><span className="block h-full rounded-full bg-tuklas-primary" style={{ width: `${count.all ? (count.done / count.all) * 100 : 0}%` }} /></span>{count.done} of {count.all}</span> : results[a.id] === "error" ? "Could not load" : "..."}
                    </td>
                    <td className={td}>{!count ? "..." : count.average === null ? <span className="text-slate-500">None yet</span> : <b>{Number(count.average.toFixed(1))}%</b>}</td>
                    <td className={`${td} whitespace-nowrap`}><button type="button" onClick={() => onItems(a.id)} className={btnLink}>Item analysis</button>{a.status === "PUBLISHED" && (a.assignedClassIds ?? []).length < classCount && <button type="button" onClick={() => onAssign(a)} className={`${btnLink} ml-4`}>Assign to another class</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[13px] text-slate-600">The numbers are for this class only. Archived assessments are in the bank.</p>
    </Panel>
  );
}
