import React, { useState } from "react";
import { BookOpen, ClipboardCheck, UsersRound } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { tableWrap, td, th, tr } from "@/components/ui/styles";
import type { GroupRecommendationDTO, AssessmentPerformanceDTO, LessonPerformanceDTO } from "@/lib/teacher/teacher-types";
import { assessmentTypeLabel } from "@/lib/assessment/type-label";

const more = "mt-3 py-1 text-sm font-semibold text-tuklas-accent-blue hover:underline";

/** Skills several learners share difficulty with, with the evidence and a suggested group action. */
export function GroupRecommendationsCard({ items, onSelectStudent }: { items: GroupRecommendationDTO[]; onSelectStudent: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const FIRST = 2;
  return (
    <Panel testId="group-recommendations" icon={<UsersRound />} title="Suggested Group Focus">
      <p className="text-sm text-slate-600 -mt-1">Shown only when several learners share the same difficulty. These are suggestions, not diagnoses.</p>
      {items.length === 0 ? <p className="mt-3 text-sm text-slate-600">No skill is difficult for several learners at once.</p> : (
        <ul className="mt-3 space-y-2.5">
          {(all ? items : items.slice(0, FIRST)).map((g) => (
            <li key={g.skillId} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3">
              <p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{g.skillTitle}</p>
              <p className="mt-1 text-sm text-slate-700 leading-snug">{g.evidence}</p>
              <p className="mt-1.5 text-sm text-[#1E3A8A] leading-snug">{g.suggestedAction}</p>
              <p className="mt-2.5 flex flex-wrap gap-1.5">
                {g.students.map((s) => <button key={s.id} type="button" onClick={() => onSelectStudent(s.id)} className="min-h-[30px] px-3 rounded-full bg-white border border-[#C9D3EA] text-[13px] font-medium text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary">{s.name}</button>)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {items.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className={more}>{all ? "Show fewer" : `Show all ${items.length} skills`}</button>}
    </Panel>
  );
}

/** How each assessment assigned to the class went. */
export function AssessmentPerformanceCard({ items, onOpen }: { items: AssessmentPerformanceDTO[]; onOpen: (id: string) => void }) {
  return (
    <Panel testId="assessment-performance" icon={<ClipboardCheck />} title="Assessments">
      {items.length === 0 ? <p className="text-sm text-slate-600">No assessment has been assigned to this class yet.</p> : (
        <ul className="divide-y divide-[#E8EEFB]">
          {items.map((a) => (
            <li key={a.assessmentId} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <button type="button" onClick={() => onOpen(a.assessmentId)} className="py-0.5 text-left text-[15px] font-semibold text-tuklas-topbar leading-snug hover:text-tuklas-primary hover:underline">{a.title}</button>
                <p className="mt-0.5 text-sm text-slate-600">{assessmentTypeLabel(a.type)}{a.status === "ARCHIVED" ? " • Archived" : ""} • {a.completed} of {a.assigned} finished</p>
              </div>
              <p className="text-right shrink-0">
                <span className="block text-lg font-bold text-tuklas-topbar leading-snug">{a.meanScorePercent === null ? "–" : `${a.meanScorePercent}%`}</span>
                <span className="text-[13px] text-slate-600">{a.passRate === null ? "No results yet" : `${Math.round(a.passRate * 100)}% passed`}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** How the class is doing in each lesson. */
export function LessonPerformanceCard({ items }: { items: LessonPerformanceDTO[] }) {
  const [all, setAll] = useState(false);
  const FIRST = 8;
  return (
    <Panel testId="lesson-performance" icon={<BookOpen />} title="Lessons">
      {items.length === 0 ? <p className="text-sm text-slate-600">No learner has started a lesson yet, and none is assigned.</p> : (
        <div className={tableWrap}>
          <table className="w-full min-w-[560px]">
            <thead><tr><th className={th}>Lesson</th><th className={th}>Started</th><th className={th}>Finished</th><th className={th}>Practice Accuracy</th></tr></thead>
            <tbody>
              {(all ? items : items.slice(0, FIRST)).map((l) => (
                <tr key={l.lessonId} className={tr}>
                  <td className={`${td} font-medium leading-snug min-w-[220px]`}>{l.title}</td>
                  <td className={`${td} whitespace-nowrap`}>{l.studentsStarted} of {l.totalStudents}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className="w-16 h-1.5 rounded-full bg-[#DCE5F7] overflow-hidden"><span className="block h-full rounded-full bg-tuklas-primary" style={{ width: `${l.totalStudents > 0 ? (l.studentsCompleted / l.totalStudents) * 100 : 0}%` }} /></span>
                      {l.studentsCompleted}
                    </span>
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{l.practiceAccuracy === null ? <span className="text-slate-500">No practice yet</span> : <><b>{l.practiceAccuracy}%</b> <span className="text-slate-600">({l.practiceQuestions} questions)</span></>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {items.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className={more}>{all ? "Show fewer lessons" : `Show all ${items.length} lessons`}</button>}
    </Panel>
  );
}
