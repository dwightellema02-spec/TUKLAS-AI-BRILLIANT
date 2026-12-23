import React, { useEffect, useMemo, useState } from "react";
import { Library, Plus, Target } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { NewSetDialog } from "@/components/teacher/practice/NewSetDialog";
import { SetQuestionsDialog } from "@/components/teacher/practice/SetQuestionsDialog";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary, noteOk } from "@/components/ui/styles";
import { useSetChoices } from "@/lib/teacher/use-set-choices";

export interface TeacherPracticeSetsPageProps {
  onNavigate?: (path: string) => void;
}

/** "12 questions (4 easy, 5 average, 3 hard)" */
function questionLine(set: any): string {
  const total = set.questions?.length || set.questionCount || 0;
  const levels = [["EASY", "easy"], ["MEDIUM", "average"], ["HARD", "hard"]].map(([key, word]) => [(set.questions ?? []).filter((x: any) => x.question?.difficulty === key).length, word] as const).filter(([n]) => n > 0);
  return `${total} question${total === 1 ? "" : "s"}${levels.length ? ` (${levels.map(([n, word]) => `${n} ${word}`).join(", ")})` : ""}`;
}

export default function TeacherPracticeSetsPage({ onNavigate }: TeacherPracticeSetsPageProps) {
  const { user } = useAuth();
  const [practiceSets, setPracticeSets] = useState<any[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [openSet, setOpenSet] = useState<any | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const choices = useSetChoices(creating || openSet !== null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadPracticeSets = async () => {
    setFailed(false);
    try {
      const res = await fetch("/api/practice-sets");
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      setPracticeSets(json.data || []);
    } catch (e) {
      console.error("Error loading practice sets", e);
      setFailed(true);
    }
  };

  useEffect(() => {
    loadPracticeSets();
  }, []);

  // "Week 2, Day 10" after "Week 2, Day 9"
  const sorted = useMemo(() => [...(practiceSets ?? [])].sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true })), [practiceSets]);
  const mine = (set: any) => user?.role === "ADMIN" || !set.createdById || set.createdById === user?.id; // the server lets a teacher change only their own sets

  if (!practiceSets) return failed ? <PageState title="The practice sets could not be loaded" text="Check the internet connection, then try again." onRetry={loadPracticeSets} /> : <PageState loading title="Opening practice sets…" />;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Practice Sets" }]}
        onNavigate={handleNav}
        title="Practice Sets"
        text="Group questions into sets that learners practice after a lesson. Tuklas checks every answer and uses the results to suggest the next step."
        actions={
          <>
            <button type="button" onClick={() => handleNav("/teacher/question-bank")} className={btnOutline}><Library className="w-4 h-4" />Question Bank</button>
            <button type="button" onClick={() => setCreating(true)} className={btnPrimary}><Plus className="w-4 h-4" />New Practice Set</button>
          </>
        }
      />
      {notice && <p role="status" className={noteOk}>{notice}</p>}

      <Panel title="All Practice Sets" action={<span className="text-sm text-slate-600 whitespace-nowrap">{sorted.length} set{sorted.length === 1 ? "" : "s"}</span>}>
        {sorted.length === 0 ? (
          <div className="py-10 text-center">
            <Target aria-hidden="true" className="w-9 h-9 text-tuklas-primary mx-auto" />
            <p className="mt-3 text-base font-bold text-tuklas-topbar">No practice sets yet</p>
            <p className="mt-1 text-sm text-slate-600">Choose "New Practice Set" to make the first one.</p>
          </div>
        ) : (
          <ul data-testid="practice-sets" className="divide-y divide-[#E8EEFB]">
            {sorted.map((set) => (
              <li key={set.id} className="flex flex-col md:flex-row md:items-center gap-x-5 gap-y-2.5 py-3.5 first:pt-1 last:pb-1">
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{set.title}</h3>
                  {set.description && <p className="mt-0.5 text-sm text-slate-700 max-w-3xl">{set.description}</p>}
                  <p className="mt-0.5 text-sm text-slate-600">{[questionLine(set), set.lesson?.title ? `Lesson: ${set.lesson.title}` : null, set.skill?.title ? `Skill: ${set.skill.title}` : null, set.createdAt ? `Created ${new Date(set.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}` : null].filter(Boolean).join(" • ")}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
                  <span className="max-sm:w-full"><StatusPill status={set.status} /></span>
                  <button type="button" onClick={() => { setNotice(null); setOpenSet(set); }} aria-label={`Questions in ${set.title}`} className={btnOutline}>Questions</button>
                  <button type="button" onClick={() => handleNav(`/student/practice/${set.id}`)} aria-label={`View ${set.title} as a learner`} className={btnOutline}>View as Learner</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {creating && <NewSetDialog choices={choices} onClose={() => setCreating(false)} onCreated={(title) => { setCreating(false); setNotice(`"${title}" was created.`); loadPracticeSets(); }} />}
      {openSet && <SetQuestionsDialog key={openSet.id} set={openSet} choices={choices} canChange={mine(openSet)} onClose={() => setOpenSet(null)} onChanged={loadPracticeSets} />}
    </StaffPage>
  );
}
