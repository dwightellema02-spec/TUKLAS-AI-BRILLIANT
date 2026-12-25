import React from "react";
import { ClipboardList, KeyRound, Users } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { PageBar, PageBarTitle } from "@/components/shared/shell/PageBar";
import { Panel } from "@/components/ui/Panel";
import { AssignmentList, JoinClassForm } from "@/components/classroom/StudentClassesCard";
import { StudentAssessmentsCard } from "@/components/assessment/StudentAssessmentsCard";
import { useStudentClasses } from "@/lib/classroom/use-student-classes";

/** My Classes: the classes the learner joined (with their teacher), what each class assigned, and joining or leaving a class. */
export default function StudentClassesPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useAuth();
  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));
  const state = useStudentClasses();
  const { classes, assignments, loaded, leave } = state;
  if (!user) return null;
  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      <PageBar><PageBarTitle over="Grade 7 Mathematics" title="My Classes" heading /></PageBar>
      <div data-testid="student-classes" className="max-w-[1480px] mx-auto grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-5 min-w-0">
          <Panel icon={<Users />} title="Classes you joined">
            {!loaded ? (
              <p className="text-sm text-slate-500 py-3">Loading…</p>
            ) : classes.length === 0 ? (
              <p className="text-sm text-slate-600 py-3">You are not in a class yet. Ask your teacher for the 6-character class code, then type it in “Join a Class”.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {classes.map((c) => (
                  <li key={c.id} className="rounded-xl border border-[#D5DFF5] bg-[#F5F8FF] p-4 flex items-start gap-3">
                    <span aria-hidden="true" className="w-11 h-11 rounded-full bg-tuklas-topbar text-white flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{c.name}</h3>
                      {c.teacherName && <p className="text-[13px] text-slate-600 mt-0.5">Teacher: {c.teacherName}</p>}
                      <button type="button" onClick={() => leave(c)} aria-label={`Leave ${c.name}`} className="mt-2 h-8 px-3 rounded-lg border border-[#E3B4B4] bg-white text-[13px] font-semibold text-red-700 hover:bg-red-50">Leave class</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel icon={<ClipboardList />} title="Assignments & Assessments" bodyClassName="space-y-2.5">
            <StudentAssessmentsCard onOpen={() => go("/student/assessments")} />
            <AssignmentList assignments={assignments} onOpenLesson={(id) => go(`/student/lessons/${id}`)} onOpenPractice={(id) => go(`/student/practice/${id}`)} />
          </Panel>
        </div>
        <Panel icon={<KeyRound />} title="Join a Class">
          <img src="/images/join-class-illustration.png" alt="" aria-hidden="true" className="w-[150px] h-auto mx-auto mb-3" />
          <p className="text-sm text-slate-600 mb-3">Enter the class code from your teacher to see the class’s assignments.</p>
          <JoinClassForm state={state} />
        </Panel>
      </div>
    </div>
  );
}
