import React, { useEffect, useState } from "react";
import { ChevronDown, Lock, Target } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { PageBar } from "@/components/shared/shell/PageBar";
import { Panel } from "@/components/ui/Panel";
import { PageState } from "@/components/ui/PageState";
import { LessonIcon } from "@/components/dashboard/LessonIcon";
import { PracticeHistoryCard, PracticeSessionItem, QuestionTypesCard, scorePill } from "@/components/practice/PracticeSideCards";
import { getData } from "@/lib/api/get-data";
import { termText } from "@/lib/curriculum/skill-label";

interface SetRow {
  id: string;
  title: string;
  description: string | null;
  questions: number;
  topic: string | null;
  order: number;
  locked: boolean;
  lockReason: string | null;
  current: boolean;
  best: number | null;
  started: boolean;
}

/** Practice sets in course order. A set waits for its lesson: while the lesson is locked, so is its practice here. */
function toRows(sets: any[], path: any[], history: PracticeSessionItem[]): SetRow[] {
  const at = new Map(path.map((n, i) => [n.lessonId, { node: n, i }]));
  return sets
    .map((s) => {
      const lesson = s.lessonId ? at.get(s.lessonId) : undefined;
      const mine = history.filter((h) => h.practiceSetId === s.id);
      const done = mine.filter((h) => h.status === "COMPLETED");
      return {
        id: s.id,
        title: s.title,
        description: s.description ?? null,
        questions: (s.questions ?? []).length,
        topic: s.skill?.title ?? s.lesson?.title ?? null,
        order: lesson?.i ?? path.length,
        locked: lesson?.node.state === "LOCKED",
        lockReason: lesson?.node.lockReasons?.[0] ?? null,
        current: lesson?.node.state === "IN_PROGRESS",
        best: done.length ? Math.max(...done.map((h) => h.score)) : null,
        started: mine.length > 0,
      };
    })
    .sort((a, b) => a.order - b.order);
}

export default function StudentPracticeSetsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<SetRow[] | null>(null);
  const [history, setHistory] = useState<PracticeSessionItem[] | null>(null);
  const [term, setTerm] = useState("");
  const [failed, setFailed] = useState(false);
  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));

  const load = async () => {
    setFailed(false);
    setRows(null);
    const [sets, path, past] = await Promise.all([getData<any[]>("/api/practice-sets"), getData<any>("/api/student/learning-path"), getData<PracticeSessionItem[]>("/api/student/practice-history")]);
    setHistory(past ?? []);
    if (!sets || !path) return setFailed(true);
    setTerm(termText(path.curriculum?.term));
    setRows(toRows(sets, path.learningPath ?? [], past ?? []));
  };
  useEffect(() => { if (user) load(); }, [user]);

  const open = (id: string) => go(`/student/practice/${id}`);
  const ready = (rows ?? []).filter((r) => !r.locked);
  const locked = (rows ?? []).filter((r) => r.locked);

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      <PageBar>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
          <h1 className="text-lg lg:text-[22px] font-bold text-tuklas-topbar leading-tight">Practice Sets <span className="text-slate-400">•</span> Grade 7 Mathematics</h1>
          {term && <span className="rounded-lg bg-[#EEF1FA] text-slate-600 text-xs lg:text-[13px] font-medium px-2.5 py-1">DepEd MATATAG {term}</span>}
        </div>
      </PageBar>
      <div className="max-w-[1480px] mx-auto grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-5 min-w-0">
          {rows === null ? (
            <PageState loading={!failed} title={failed ? "Your practice sets could not be loaded" : "Loading your practice sets…"} onRetry={load} />
          ) : (
            <>
              <Panel icon={<Target />} title="Ready for you" action={<span className="text-sm text-slate-500">{ready.length} {ready.length === 1 ? "set" : "sets"}</span>}>
                {ready.length === 0 ? (
                  <p className="py-4 text-sm text-slate-600">{rows.length ? "Finish your first lesson to open its practice set." : "Your teacher has not published a practice set yet."}</p>
                ) : (
                  <ul className="divide-y divide-[#E8EEFB]">{ready.map((r) => <PracticeRow key={r.id} row={r} onOpen={open} />)}</ul>
                )}
              </Panel>
              {locked.length > 0 && (
                <details className="group/locked bg-white rounded-2xl border border-[#D9E2F5] shadow-card overflow-hidden">
                  <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer px-4 sm:px-5 py-4 flex items-center gap-2.5 text-tuklas-topbar">
                    <Lock aria-hidden="true" className="w-5 h-5 text-slate-500" />
                    <h2 className="flex-1 text-base font-bold">Locked for now</h2>
                    <span className="text-sm text-slate-500">{locked.length} {locked.length === 1 ? "set" : "sets"}</span>
                    <ChevronDown aria-hidden="true" className="w-5 h-5 text-slate-500 transition-transform group-open/locked:rotate-180" />
                  </summary>
                  <p className="px-4 sm:px-5 pb-2 text-sm text-slate-600">Each of these opens together with its lesson.</p>
                  <ul className="px-4 sm:px-5 pb-3 divide-y divide-[#E8EEFB]">{locked.map((r) => <PracticeRow key={r.id} row={r} onOpen={open} />)}</ul>
                </details>
              )}
            </>
          )}
        </div>
        <div className="space-y-5 min-w-0">
          <PracticeHistoryCard sessions={history} onOpen={open} />
          <QuestionTypesCard />
        </div>
      </div>
    </div>
  );
}

function PracticeRow({ row, onOpen }: { row: SetRow; onOpen: (id: string) => void }) {
  return (
    <li className="py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-2.5">
      <span aria-hidden="true" className="hidden sm:flex w-12 h-12 rounded-xl bg-[#F1F5FF] items-center justify-center shrink-0 overflow-hidden"><LessonIcon title={row.title} index={row.order} muted={row.locked} /></span>
      <div className="min-w-0 flex-1 basis-60">
        <h3 className={`text-[15px] font-semibold leading-snug ${row.locked ? "text-slate-600" : "text-tuklas-topbar"}`}>{row.title}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-slate-600">
          <span>{row.questions} {row.questions === 1 ? "question" : "questions"}</span>
          {row.current && <span className="rounded-full bg-[#DCE8FF] text-tuklas-primary px-2 py-0.5 text-xs font-semibold">For your current lesson</span>}
          {row.best !== null && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${scorePill(row.best)}`}>Best score {row.best}%</span>}
          {row.best === null && row.started && <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-xs font-semibold">Not finished</span>}
          {row.locked && row.lockReason && <span>{row.lockReason}</span>}
        </p>
      </div>
      {row.locked ? (
        <Lock aria-label="Locked" role="img" className="w-5 h-5 text-slate-400 shrink-0 mx-4" />
      ) : (
        <button type="button" onClick={() => onOpen(row.id)} aria-label={`${row.started ? "Practice Again" : "Start Practice"}: ${row.title}`} className={`h-10 px-4 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 max-sm:w-full ${row.best !== null ? "border border-[#B9CBF3] bg-white text-tuklas-primary hover:bg-blue-50" : "bg-tuklas-primary hover:bg-tuklas-primary-hover text-white"}`}>
          {row.started ? "Practice Again" : "Start Practice"}
        </button>
      )}
    </li>
  );
}
