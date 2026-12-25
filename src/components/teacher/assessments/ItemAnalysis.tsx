import React, { useState } from "react";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { StatTile } from "@/components/ui/StatTile";
import { selectField, tableWrap, td, th, tr } from "@/components/ui/styles";
import type { AssessmentResults } from "@/lib/teacher/use-assessments";

const STATUS: Record<string, [string, string]> = { NOT_STARTED: ["Not started", "bg-[#E8ECF4] text-slate-700"], IN_PROGRESS: ["In progress", "bg-[#DDE9FE] text-[#1E40AF]"], COMPLETED: ["Completed", "bg-[#D9F7E4] text-[#14713A]"] };
const whole = (x: number) => `${Math.round(x * 100)}%`;
const dayText = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/**
 * The results of one assessment: four totals, how many got each question right, and every learner's score.
 * With `learners` the totals and the learner list are for that class only; the server counts the questions over every class that took it.
 */
export function ItemAnalysis({ data, learners = null, moreClasses = false }: { data: AssessmentResults; learners?: Set<string> | null; moreClasses?: boolean }) {
  const [hardestFirst, setHardestFirst] = useState(false);
  const students = learners ? data.students.filter((s) => learners.has(s.studentId)) : data.students;
  const done = students.filter((s) => s.scorePercent !== null);
  const mean = learners ? (done.length ? done.reduce((sum, s) => sum + s.scorePercent!, 0) / done.length : null) : data.summary.meanScorePercent;
  const passed = learners ? (done.length ? done.filter((s) => s.isPassed).length / done.length : null) : data.summary.passRate;
  const items = data.items.map((it, i) => ({ ...it, no: i + 1 }));
  if (hardestFirst) items.sort((a, b) => (a.accuracy ?? 2) - (b.accuracy ?? 2));
  const answered = data.items.some((it) => it.answered > 0);

  return (
    <div className="space-y-5">
      <div data-testid="results-summary" className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
        <StatTile className="bg-white! shadow-card" label="Assigned" value={students.length}>learner{students.length === 1 ? "" : "s"}</StatTile>
        <StatTile className="bg-white! shadow-card" label="Completed" value={done.length}>{students.length ? `${Math.round((done.length / students.length) * 100)}% turned in` : "Nobody has it yet"}</StatTile>
        <StatTile className="bg-white! shadow-card" label="Average" value={mean === null ? "–" : `${Number(mean.toFixed(1))}%`}>{mean === null ? "No graded result yet" : `${Number(((mean / 100) * data.assessment.totalPoints).toFixed(1))} of ${data.assessment.totalPoints} point${data.assessment.totalPoints === 1 ? "" : "s"}`}</StatTile>
        <StatTile className="bg-white! shadow-card" label="Pass rate" value={passed === null ? "–" : whole(passed)}>Passing score {data.assessment.passingScorePercent}%</StatTile>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start">
        <Panel
          title="Item Analysis"
          action={answered ? <select aria-label="Order of the questions" value={hardestFirst ? "hard" : "test"} onChange={(e) => setHardestFirst(e.target.value === "hard")} className={`${selectField} w-auto!`}><option value="test">Order in the test</option><option value="hard">Hardest first</option></select> : undefined}
        >
          <p className="-mt-1 text-sm text-slate-600">How many of the learners who answered got each question right.{moreClasses ? " This part counts every class that took the assessment." : ""}</p>
          {items.length === 0 ? <p className="mt-4 text-sm text-slate-600">This assessment has no questions.</p> : (
            <ol className="mt-3 divide-y divide-[#E8EEFB]">
              {items.map((it) => (
                <li key={it.itemId} className="py-3 grid gap-x-5 gap-y-2 sm:grid-cols-[minmax(0,1fr)_190px] items-center">
                  <div className="flex gap-3 min-w-0 text-sm text-slate-900 leading-relaxed"><span className="shrink-0 w-7 h-7 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] font-semibold flex items-center justify-center">{it.no}</span><span className="min-w-0 pt-0.5"><MathText content={it.prompt} /></span></div>
                  <div className="pl-10 sm:pl-0">
                    <div className="flex items-baseline justify-between text-sm"><b className="text-tuklas-topbar">{it.accuracy === null ? "–" : `${whole(it.accuracy)} right`}</b><span className="text-[13px] text-slate-600">{it.answered} answered</span></div>
                    <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-[#DCE5F7] overflow-hidden"><div className="h-full rounded-full bg-tuklas-primary" style={{ width: whole(it.accuracy ?? 0) }} /></div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title={<>Learner Scores <span className="font-medium text-slate-500">({students.length})</span></>}>
          {students.length === 0 ? <p className="text-sm text-slate-600">{data.summary.assigned === 0 ? "This assessment is not assigned to any class yet." : "No learner of this class has this assessment."}</p> : (
            <div className={tableWrap}>
              <table data-testid="results-students" className="w-full min-w-[460px]">
                <thead><tr><th className={th}>Learner</th><th className={th}>Status</th><th className={th}>Score</th><th className={th}>Result</th></tr></thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.studentId} className={tr}>
                      <td className={td}><span className="block font-medium text-slate-900">{s.name}</span>{s.submittedAt && <span className="block text-[13px] text-slate-600">{dayText(s.submittedAt)}</span>}</td>
                      <td className={td}><span className={`inline-flex items-center h-6 px-2.5 rounded-full text-[13px] font-medium whitespace-nowrap ${STATUS[s.status]?.[1] ?? "bg-slate-100 text-slate-700"}`}>{STATUS[s.status]?.[0] ?? s.status}</span></td>
                      <td className={`${td} font-semibold`}>{s.scorePercent === null ? "–" : `${s.scorePercent}%`}</td>
                      <td className={`${td} whitespace-nowrap`}>{s.isPassed === null ? "–" : s.isPassed ? "Passed" : "Below pass mark"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
