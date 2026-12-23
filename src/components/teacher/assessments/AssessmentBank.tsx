import React, { useState } from "react";
import { ClipboardList, Clock3, FileText, Plus, Star } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { btnDanger, btnOutline, btnPrimary, field, selectField } from "@/components/ui/styles";
import { assessmentTypeLabel } from "@/lib/assessment/type-label";
import type { Assessments, TeacherAssessment } from "@/lib/teacher/use-assessments";

const STATUS: Record<string, string> = { DRAFT: "bg-[#FEF3C7] text-[#92400E]", PUBLISHED: "bg-[#D9F7E4] text-[#14713A]", ARCHIVED: "bg-[#E8ECF4] text-slate-700" };
const FILTERS: Array<[string, string]> = [["", "All"], ["DRAFT", "Drafts"], ["PUBLISHED", "Published"], ["ARCHIVED", "Archived"]];

/** Every assessment the teacher made, with what can be done next: publish, assign, see results, archive. */
export function AssessmentBank({ data, onBuild, onAssign, onResults }: { data: Assessments; onBuild: () => void; onAssign: (a: TeacherAssessment) => void; onResults: (a: TeacherAssessment) => void }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const list = data.list ?? [];
  const shown = list.filter((a) => (!status || a.status === status) && (!search || a.title.toLowerCase().includes(search.toLowerCase())));
  const classNames = (a: TeacherAssessment) => (a.assignedClassIds ?? []).map((id) => data.classes?.find((c) => c.id === id)?.name).filter(Boolean).join(", ");

  return (
    <Panel
      title={<>Assessment Bank <span className="font-medium text-slate-500">({list.length})</span></>}
      action={<button type="button" data-testid="new-assessment" onClick={onBuild} className={btnPrimary}><Plus className="w-4 h-4" />New Assessment</button>}
    >
      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#C9D3EA] px-5 py-10 text-center">
          <ClipboardList aria-hidden="true" className="mx-auto w-8 h-8 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-tuklas-topbar">You have not made any assessments yet.</p>
          <p className="mt-1 text-sm text-slate-600">Choose questions from your bank, publish the assessment, then assign it to a class.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2.5">
            <input type="search" aria-label="Search assessments" placeholder="Search assessments..." value={search} onChange={(e) => setSearch(e.target.value)} className={`${field} flex-1 min-w-[180px] w-auto! sm:max-w-sm`} />
            <select aria-label="Show status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${selectField} w-auto!`}>{FILTERS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </div>
          {shown.length === 0 && <p className="mt-4 text-sm text-slate-600">No assessment matches.</p>}
          <ul className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            {shown.map((a) => (
              <li key={a.id} data-testid="teacher-assessment" className="flex flex-col rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{a.title}</h3>
                  <span className={`shrink-0 h-6 px-2.5 inline-flex items-center rounded-full text-xs font-semibold uppercase ${STATUS[a.status] ?? "bg-slate-100 text-slate-700"}`}>{a.status}</span>
                </div>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 [&_svg]:w-4 [&_svg]:h-4 [&_li]:flex [&_li]:items-center [&_li]:gap-1.5">
                  <li><ClipboardList aria-hidden="true" />{assessmentTypeLabel(a.type)}</li>
                  <li><FileText aria-hidden="true" />{a.itemCount} item{a.itemCount === 1 ? "" : "s"}, {a.totalPoints} point{a.totalPoints === 1 ? "" : "s"}</li>
                  {a.timeLimitMinutes ? <li><Clock3 aria-hidden="true" />{a.timeLimitMinutes} minutes</li> : null}
                  <li><Star aria-hidden="true" />Pass at {a.passingScorePercent}%</li>
                </ul>
                <p className="mt-1.5 text-sm text-slate-600">{(a.assignedClassIds ?? []).length === 0 ? "Not assigned to a class yet" : <>Assigned to {classNames(a) || `${a.assignedClassIds!.length} class${a.assignedClassIds!.length === 1 ? "" : "es"}`}</>}</p>
                <div className="mt-auto pt-3.5 flex flex-wrap gap-2">
                  {a.status === "DRAFT" && <button type="button" disabled={data.busy} data-testid="publish-assessment" onClick={() => data.publish(a)} className={`${btnPrimary} min-h-[38px]!`}>Publish</button>}
                  {a.status === "PUBLISHED" && <button type="button" data-testid="open-assign" onClick={() => onAssign(a)} className={`${(a.assignedClassIds ?? []).length === 0 ? btnPrimary : btnOutline} min-h-[38px]!`}>Assign to a class</button>}
                  <button type="button" data-testid="view-results" onClick={() => onResults(a)} className={`${btnOutline} min-h-[38px]!`}>Results</button>
                  {a.status === "PUBLISHED" && <button type="button" disabled={data.busy} data-testid="archive-assessment" onClick={() => data.archive(a)} className={`${btnDanger} min-h-[38px]!`}>Archive</button>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
