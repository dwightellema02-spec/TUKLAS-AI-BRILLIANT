import React from "react";
import { BookOpen, ClipboardList, Target, Users } from "lucide-react";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { StudentAssessmentsCard } from "@/components/assessment/StudentAssessmentsCard";
import { dueText } from "@/lib/dashboard/day-streak";
import { AssignmentItem, useStudentClasses } from "@/lib/classroom/use-student-classes";

const STATE: Record<string, { text: string; cls: string }> = {
  NOT_STARTED: { text: "Not started", cls: "bg-slate-100 text-slate-600" },
  IN_PROGRESS: { text: "In progress", cls: "bg-[#FEF3C7] text-[#B45309]" },
  COMPLETED: { text: "Completed", cls: "bg-[#DCFCE7] text-[#15803D]" },
};

type ClassesState = ReturnType<typeof useStudentClasses>;

export function AssignmentList({ assignments, onOpenLesson, onOpenPractice, limit }: { assignments: AssignmentItem[]; onOpenLesson?: (id: string) => void; onOpenPractice?: (id: string) => void; limit?: number }) {
  if (assignments.length === 0) return <p className="text-sm text-slate-500">No assignments right now.</p>;
  const link = "h-9 px-3.5 rounded-lg border border-[#B9CBF3] text-tuklas-primary bg-white text-[13px] font-semibold hover:bg-blue-50 whitespace-nowrap";
  return (
    <ul data-testid="student-assignments" className="space-y-2">
      {(limit ? assignments.slice(0, limit) : assignments).map((a) => (
        <li key={a.id} className="rounded-xl border border-[#D9E2F5] px-3.5 py-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <ClipboardList aria-hidden="true" className="w-6 h-6 text-tuklas-primary shrink-0" />
          <div className="min-w-0 flex-1 basis-40">
            <p className="text-sm font-semibold text-tuklas-topbar leading-snug">{a.title}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {[a.classroomName, a.lessonTitle, dueText(a.dueDate)].filter(Boolean).join(" • ")}
              {STATE[a.state] && <span className={`ml-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATE[a.state].cls}`}>{STATE[a.state].text}</span>}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            {a.lessonId && onOpenLesson ? (
              <button type="button" onClick={() => onOpenLesson(a.lessonId!)} className={link}><BookOpen aria-hidden="true" className="inline w-4 h-4 mr-1.5 -mt-0.5" />Open lesson</button>
            ) : null}
            {a.practiceSetId && onOpenPractice ? (
              <button type="button" data-testid="open-practice-assignment" onClick={() => onOpenPractice(a.practiceSetId!)} className={link}><Target aria-hidden="true" className="inline w-4 h-4 mr-1.5 -mt-0.5" />Start practice</button>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Class code box. The code comes from the teacher. */
export function JoinClassForm({ state }: { state: ClassesState }) {
  const { code, setCode, busy, message, join } = state;
  return (
    <div className="min-w-0">
      <form onSubmit={join} className="flex gap-2">
        <input
          id="join-code-input"
          aria-label="Join a class: 6-character code from your teacher"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Enter 6-character code"
          className="flex-1 min-w-0 h-11 rounded-lg border border-[#C6D3EF] bg-white px-3 text-[15px] uppercase tracking-wide placeholder:text-sm placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:outline-none focus:border-tuklas-primary focus:ring-2 focus:ring-blue-200"
        />
        <button type="submit" aria-label="Join class" disabled={busy || !code.trim()} className="h-11 px-4 @[430px]:px-5 rounded-lg bg-tuklas-primary lg:bg-tuklas-navy-btn hover:bg-tuklas-topbar text-white text-[15px] font-semibold shrink-0 disabled:cursor-not-allowed disabled:bg-[#5B6B92]">
          {busy ? "Joining…" : "Join"}
        </button>
      </form>
      {message && <p role="status" className={`mt-2 text-sm ${message.ok ? "text-emerald-700" : "text-red-700"}`}>{message.text}</p>}
    </div>
  );
}

/**
 * Dashboard cards "My Classes & Assignments" and "Join a Class". On a phone they are drawn as one card; on a computer they
 * are two cards in different places of the dashboard grid, which is why the wrapper itself has no box.
 */
export function StudentClassesCard({
  onOpenLesson,
  onOpenPractice,
  onOpenAssessments,
  onViewAll,
  classesClassName = "",
  joinClassName = "",
}: {
  onOpenLesson?: (lessonId: string) => void;
  onOpenPractice?: (practiceSetId: string) => void;
  onOpenAssessments: () => void;
  onViewAll: () => void;
  /** Grid placement of the two cards. */
  classesClassName?: string;
  joinClassName?: string;
}) {
  const state = useStudentClasses();
  const { classes, assignments, loaded } = state;
  return (
    <div data-testid="student-classes" className="contents">
      <Panel
        id="my-classes"
        icon={<Users />}
        title={<>My Classes <span className="whitespace-nowrap">&amp; Assignments</span></>}
        action={classes.length > 0 ? <PanelLink onClick={onViewAll}>View All</PanelLink> : undefined}
        className={`max-md:rounded-b-none max-md:border-b-0 max-md:shadow-none ${classesClassName}`}
        bodyClassName="space-y-2.5"
      >
        {classes.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5" aria-label="My classes">
            {classes.map((c) => (
              <li key={c.id} className="rounded-full bg-[#E7EDFB] text-tuklas-topbar text-xs font-medium px-3 py-1" title={c.teacherName ? `Teacher: ${c.teacherName}` : undefined}>Class: {c.name}</li>
            ))}
          </ul>
        ) : (
          loaded && <p className="text-sm text-slate-500">You are not in a class yet. Ask your teacher for a class code.</p>
        )}
        <StudentAssessmentsCard onOpen={onOpenAssessments} />
        {(classes.length > 0 || assignments.length > 0) && <AssignmentList assignments={assignments} onOpenLesson={onOpenLesson} onOpenPractice={onOpenPractice} limit={4} />}
        {assignments.length > 4 && <PanelLink onClick={onViewAll}>{assignments.length - 4} more</PanelLink>}
      </Panel>

      <section aria-labelledby="join-a-class" className={`@container bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-4 sm:px-5 pt-4 flex flex-col min-w-0 overflow-hidden max-md:rounded-t-none max-md:border-t-0 max-md:-mt-4 max-md:pt-0 max-md:pb-4 ${joinClassName}`}>
        <h2 id="join-a-class" className="flex items-center gap-2.5 text-[15px] md:text-lg font-semibold md:font-bold text-tuklas-topbar">
          <Users aria-hidden="true" className="hidden md:block w-[22px] h-[22px]" />
          Join a Class
        </h2>
        <div className="flex-1 flex items-end gap-4 mt-1.5 md:mt-2">
          <img src="/images/join-class-illustration.png" alt="" aria-hidden="true" className="hidden md:@[350px]:block w-[100px] @[430px]:w-[146px] h-auto shrink-0 object-contain" />
          <div className="flex-1 min-w-0 self-center md:pb-4 space-y-2">
            <p className="hidden md:block text-[13px] text-slate-600 leading-snug">Enter your class code to access assignments.</p>
            <JoinClassForm state={state} />
          </div>
        </div>
      </section>
    </div>
  );
}
