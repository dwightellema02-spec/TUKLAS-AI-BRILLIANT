import React, { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { AssessmentRow, AssignedAssessment, AttemptSummary, CompletedAssessment } from "@/components/assessment/AssessmentCards";
import { GuidelinesCard, SummaryCard, TeacherNoticeCard } from "@/components/assessment/AssessmentSideCards";
import { PageBar, PageBarTitle } from "@/components/shared/shell/PageBar";
import { PageState } from "@/components/ui/PageState";
import { getData } from "@/lib/api/get-data";
import { authFetch } from "@/lib/auth/auth-context";
import { useStudentClasses } from "@/lib/classroom/use-student-classes";
import { termText } from "@/lib/curriculum/skill-label";

const empty = "bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-5 py-6 text-[15px] text-slate-600";

/** My Assessments: what the teacher assigned, what is finished, and the rules. */
export default function StudentAssessmentsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const go = (p: string) => (onNavigate ? onNavigate(p) : (window.location.pathname = p));
  const [rows, setRows] = useState<AssessmentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"assigned" | "completed">("assigned");
  const [attempts, setAttempts] = useState<Record<string, AttemptSummary>>({});
  const [term, setTerm] = useState("");
  const { classes, assignments } = useStudentClasses();

  const load = async () => {
    setError(null);
    try {
      const res = await authFetch("/api/student/assessments");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not load your assessments");
      const list: AssessmentRow[] = json.data || [];
      setRows(list);
      // When each finished one was taken, and for how long, is part of its result.
      const finished = await Promise.all(list.filter((r) => r.progress === "COMPLETED" && r.attemptId).map((r) => getData<AttemptSummary>(`/api/student/assessments/attempts/${r.attemptId}`)));
      setAttempts(Object.fromEntries(finished.filter((a): a is AttemptSummary => !!a).map((a) => [a.id, a])));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your assessments");
    }
  };

  useEffect(() => {
    load();
    getData<any>("/api/student/learning-path").then((path) => setTerm(termText(path?.curriculum?.term)));
  }, []);

  const bar = <PageBar><PageBarTitle over={`Grade 7 Mathematics${term ? ` • DepEd MATATAG ${term}` : ""}`} title="Assessments" /></PageBar>;
  if (error) return <>{bar}<PageState icon={<ClipboardCheck />} title="Your assessments could not be loaded" text={error} onRetry={load} /></>;
  if (!rows) return <>{bar}<PageState loading title="Loading your assessments" /></>;

  const waiting = rows.filter((r) => r.progress !== "COMPLETED");
  const completed = rows.filter((r) => r.progress === "COMPLETED");
  const average = completed.length ? Math.round(completed.reduce((sum, r) => sum + (r.scorePercent ?? 0), 0) / completed.length) : null;
  const teachers = [...new Set(classes.map((c) => c.teacherName).filter(Boolean))];
  const noted = assignments.find((a) => a.description && a.state !== "COMPLETED") ?? assignments.find((a) => a.description);

  const tabButton = (id: typeof tab, label: string, count: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`-mb-px px-2 sm:px-3.5 pb-2.5 pt-1 border-b-[3px] text-[15px] sm:text-[17px] leading-tight ${tab === id ? "border-tuklas-primary text-tuklas-primary font-semibold" : "border-transparent text-slate-600 font-medium hover:text-tuklas-primary"}`}
    >
      {label}<span className="max-sm:hidden"> Assessments</span> ({count})
    </button>
  );
  const heading = "text-lg sm:text-[19px] font-semibold text-tuklas-topbar";

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      {bar}
      <div className="max-w-[1480px] mx-auto grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-bold text-tuklas-topbar leading-tight">My Assessments</h1>
          <p className="mt-1 text-[15px] sm:text-base text-slate-600">Complete the tests and quizzes your teacher assigned. Your teacher can see your results.</p>

          <div role="tablist" aria-label="Assessments" className="mt-5 flex gap-1 border-b border-[#CFD9EF]">
            {tabButton("assigned", "Assigned", waiting.length)}
            {tabButton("completed", "Completed", completed.length)}
          </div>

          <div role="tabpanel" className="mt-5 space-y-6">
            {tab === "assigned" && (
              <section aria-label="Assigned Assessments">
                <h2 className={heading}>Assigned Assessments</h2>
                {rows.length === 0 ? (
                  <p data-testid="no-assessments" className={`mt-3 ${empty}`}>Nothing has been assigned to you yet. If your teacher gave you a class code, join the class from your dashboard.</p>
                ) : waiting.length === 0 ? (
                  <p className={`mt-3 ${empty}`}>You are all caught up. No assessment is waiting for you.</p>
                ) : (
                  <ul className="mt-3 space-y-3.5">
                    {waiting.map((r) => <AssignedAssessment key={r.id} row={r} onOpen={() => go(`/student/assessments/${r.id}`)} />)}
                  </ul>
                )}
              </section>
            )}
            {(tab === "completed" || completed.length > 0) && (
              <section aria-label="Completed Assessments">
                <h2 className={heading}>Completed Assessments</h2>
                {completed.length === 0 ? (
                  <p className={`mt-3 ${empty}`}>You have not finished an assessment yet.</p>
                ) : (
                  <ul className="mt-3 space-y-3.5">
                    {completed.map((r) => (
                      <CompletedAssessment key={r.id} row={r} attempt={attempts[r.attemptId ?? ""]} onOpen={() => go(`/student/assessments/${r.id}`)} onResult={() => go(`/student/assessments/${r.id}?result=${r.attemptId}`)} />
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        </div>

        <div className="space-y-5 min-w-0">
          <GuidelinesCard teacher={teachers.length === 1 ? teachers[0] : undefined} />
          <TeacherNoticeCard
            note={
              noted
                ? { text: noted.description!, teacher: classes.find((c) => c.name === noted.classroomName)?.teacherName, about: `About “${noted.title}” • ${noted.classroomName}` }
                : null
            }
          />
          <SummaryCard completed={completed.length} average={average} pending={waiting.length} />
        </div>
      </div>
    </div>
  );
}
