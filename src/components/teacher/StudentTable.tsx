import React from "react";
import { ArrowRight, Search } from "lucide-react";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { Panel } from "@/components/ui/Panel";
import { btnLink, field, tableWrap, td, th, tr } from "@/components/ui/styles";
import type { StudentListItemDTO } from "@/lib/teacher/teacher-types";

export interface StudentTableProps {
  students: StudentListItemDTO[];
  total: number;
  page: number;
  totalPages: number;
  search: string;
  onSearchChange: (q: string) => void;
  onPageChange: (p: number) => void;
  onSelectStudent: (studentId: string) => void;
  loading?: boolean;
  /** Title of the card. */
  title?: React.ReactNode;
  /** On a class page every learner is in the same class, so the column is left out. */
  hideClass?: boolean;
  /** Class page only: guardian consent on file, and taking a learner out of the class. */
  consent?: { values: Record<string, boolean>; onChange: (studentId: string, given: boolean) => void };
  onRemove?: (studentId: string, name: string) => void;
}

const STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: "Active", cls: "bg-[#DCFCE7] text-[#15803D]" },
  NEEDS_SUPPORT: { label: "Needs Support", cls: "bg-[#FEF3C7] text-[#92400E]" },
  NO_DATA: { label: "No activity yet", cls: "bg-slate-100 text-slate-600" },
  INACTIVE: { label: "Inactive", cls: "bg-slate-100 text-slate-600" },
};

/** One line per learner: where they are, how they are doing and when they last worked. */
export function StudentTable({ students, total, page, totalPages, search, onSearchChange, onPageChange, onSelectStudent, loading = false, title, hideClass = false, consent, onRemove }: StudentTableProps) {
  const columns = 7 + (hideClass ? 0 : 1) + (consent ? 1 : 0);
  return (
    <Panel title={title}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search aria-hidden="true" className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="search" value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search learners by name or email..." aria-label="Search learners by name or email" className={`${field} pl-9`} />
        </div>
        <span className="text-sm text-slate-600">Showing {students.length} of {total} learner{total === 1 ? "" : "s"}</span>
      </div>

      <div className={`${tableWrap} mt-4 ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
        <table className="w-full min-w-[860px]">
          <thead>
            <tr>
              <th className={th}>Learner</th>
              {!hideClass && <th className={th}>Class</th>}
              <th className={th}>Current Lesson</th>
              <th className={th}>Accuracy</th>
              <th className={th}>Mastery</th>
              <th className={th}>Last Active</th>
              <th className={th}>Status</th>
              {consent && <th className={`${th} whitespace-normal`}>Guardian Consent</th>}
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr><td colSpan={columns} className="px-3 py-10 text-center text-sm text-slate-600">{search ? "No learner matches your search." : "No learners in your classes yet."}</td></tr>
            )}
            {students.map((st) => {
              const status = STATUS[st.status] ?? STATUS.INACTIVE;
              return (
                <tr key={st.id} onClick={() => onSelectStudent(st.id)} className={`${tr} hover:bg-[#F5F8FF] cursor-pointer`}>
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="w-9 h-9 rounded-full bg-[#DDE9FE] text-tuklas-primary text-[13px] font-bold flex items-center justify-center shrink-0">{initialsOf(st.name)}</span>
                      <span className="min-w-[128px] leading-snug"><span className="block font-semibold text-slate-900">{st.name}</span><span className="block text-[13px] text-slate-600 break-words">{st.email}</span></span>
                    </span>
                  </td>
                  {!hideClass && <td className={`${td} min-w-[130px]`}>{st.classrooms.map((c) => c.name).join(", ") || "No class"}</td>}
                  <td className={`${td} min-w-[170px] max-w-[240px]`}>
                    {st.currentLesson ? (
                      <>
                        <span className="line-clamp-2 font-medium leading-snug" title={st.currentLesson.title}>{st.currentLesson.title}</span>
                        <span className="mt-1.5 flex items-center gap-2 text-[13px] text-slate-600">
                          <span aria-hidden="true" className="w-20 h-1.5 rounded-full bg-[#DCE5F7] overflow-hidden"><span className="block h-full rounded-full bg-tuklas-primary" style={{ width: `${st.currentLesson.progressPercentage}%` }} /></span>
                          {st.currentLesson.progressPercentage}%
                        </span>
                      </>
                    ) : <span className="text-slate-500">Not started</span>}
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{st.overallAccuracy === null ? <span className="text-slate-500" title="No scored practice yet">None yet</span> : <b>{st.overallAccuracy}%</b>}</td>
                  <td className={td}>{st.primaryMastery ? <MasteryBadge level={st.primaryMastery.status} size="sm" /> : <span className="text-slate-500">None yet</span>}</td>
                  <td className={`${td} whitespace-nowrap`}>{st.lastActivityDisplay}</td>
                  <td className={td}><span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap ${status.cls}`}>{status.label}</span></td>
                  {consent && (
                    <td className={td} onClick={(e) => e.stopPropagation()}>
                      <label className="inline-flex items-center gap-2 min-h-[36px] pr-2 cursor-pointer" title="A parent or guardian's consent for this learner is on file">
                        <input type="checkbox" data-testid={`guardian-${st.id}`} aria-label={`Guardian consent on file for ${st.name}`} checked={!!consent.values[st.id]} onChange={(e) => consent.onChange(st.id, e.target.checked)} className="w-[18px] h-[18px] accent-tuklas-primary" />
                        <span className="text-[13px] text-slate-600 whitespace-nowrap">{consent.values[st.id] ? "On file" : "Not yet"}</span>
                      </label>
                    </td>
                  )}
                  <td className={`${td} whitespace-nowrap`} onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => onSelectStudent(st.id)} className={btnLink}>View<span className="sr-only"> {st.name}</span><ArrowRight className="w-4 h-4" /></button>
                    {onRemove && <button type="button" onClick={() => onRemove(st.id, st.name)} className="ml-3 min-h-[32px] text-sm font-semibold text-slate-600 hover:text-[#B42318] hover:underline">Remove<span className="sr-only"> {st.name}</span></button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3 text-sm text-slate-600">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="min-h-[38px] px-3 rounded-lg font-semibold text-tuklas-primary hover:bg-[#EAF0FD] disabled:text-slate-400 disabled:hover:bg-transparent">Previous</button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="min-h-[38px] px-3 rounded-lg font-semibold text-tuklas-primary hover:bg-[#EAF0FD] disabled:text-slate-400 disabled:hover:bg-transparent">Next</button>
        </div>
      )}
    </Panel>
  );
}
