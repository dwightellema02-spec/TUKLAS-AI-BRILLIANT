import React, { useEffect, useMemo, useState } from "react";
import { LessonStatus } from "@prisma/client";
import { BookOpen, Loader2, Network, Plus } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { MathAuthorizationNotice, useMathAuthorization } from "@/components/teacher/MathAuthorizationNotice";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill, statusLabel } from "@/components/ui/StatusPill";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnOutline, btnPrimary, noteError, noteOk } from "@/components/ui/styles";
import { lessonDay, shortLessonTitle } from "@/lib/lessons/lesson-title";

export interface TeacherLessonsPageProps {
  onNavigate?: (path: string) => void;
}

const FILTERS = ["ALL", "DRAFT", "REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"];
/** What a teacher does next with a lesson, by its status. */
const NEXT_STEP: Record<string, { to: LessonStatus; label: string }> = {
  DRAFT: { to: "REVIEW", label: "Submit for Review" },
  REVIEW: { to: "APPROVED", label: "Approve" },
  APPROVED: { to: "PUBLISHED", label: "Publish" },
};
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function TeacherLessonsPage({ onNavigate }: TeacherLessonsPageProps) {
  const { user } = useAuth();
  const mathAuth = useMathAuthorization();
  const [lessons, setLessons] = useState<any[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchLessons = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const url = statusFilter === "ALL" ? "/api/lessons" : `/api/lessons?status=${statusFilter}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setLessons(json.data || []);
      } else setFailed(true);
    } catch (e) {
      console.error("Failed to load lessons:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, [statusFilter]);

  const handleStatusTransition = async (lesson: any, targetStatus: LessonStatus) => {
    setNotice(null);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "The status could not be changed." });
        return;
      }
      setNotice({ ok: true, text: `"${lesson.title}" is now: ${statusLabel(targetStatus)}.${targetStatus === "PUBLISHED" ? " Learners can see it." : ""}` });
      fetchLessons();
    } catch (err: unknown) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "The status could not be changed." });
    }
  };

  const handleDelete = async (lesson: any) => {
    if (!window.confirm(`Delete "${lesson.title}"? This cannot be undone.`)) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}`, { method: "DELETE" });
      if (res.ok) {
        setNotice({ ok: true, text: `"${lesson.title}" was deleted.` });
        fetchLessons();
      } else {
        const data = await res.json().catch(() => ({}));
        setNotice({ ok: false, text: data.error || "The lesson could not be deleted." });
      }
    } catch (err: unknown) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "The lesson could not be deleted." });
    }
  };

  // the server lists lessons by their number only, which mixes the units; show them unit by unit in course order
  const units = useMemo(() => {
    const groups = new Map<string, { key: string; label: string; order: number; lessons: any[] }>();
    for (const l of lessons ?? []) {
      const term = l.unit?.term?.termNumber ?? 0, unit = l.unit?.sequenceOrder ?? 0;
      const key = l.unit?.id ?? l.unitId ?? "none";
      if (!groups.has(key)) groups.set(key, { key, label: `${term ? `Term ${term} • ` : ""}${l.unit?.title ?? "No unit"}`, order: term * 1000 + unit, lessons: [] });
      groups.get(key)!.lessons.push(l);
    }
    return [...groups.values()].sort((a, b) => a.order - b.order).map((g) => ({ ...g, lessons: g.lessons.sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0)) }));
  }, [lessons]);

  if (!lessons && loading) return <PageState loading title="Opening lessons…" />;
  if (!lessons && failed) return <PageState title="The lessons could not be loaded" text="Check the internet connection, then try again." onRetry={fetchLessons} />;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <MathAuthorizationNotice auth={mathAuth} />
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons" }]}
        onNavigate={handleNav}
        title="Lessons"
        text="Write a lesson or import one from a Word or PDF file, check it, then publish it for your learners."
        actions={
          <>
            <button type="button" onClick={() => handleNav("/teacher/curriculum")} className={btnOutline}><Network className="w-4 h-4" />Curriculum</button>
            <button type="button" onClick={() => handleNav("/teacher/lessons/new")} className={btnPrimary}><Plus className="w-4 h-4" />New Lesson</button>
          </>
        }
      />

      <Tabs label="Lessons by status" idBase="lessons" value={statusFilter} onChange={setStatusFilter} items={FILTERS.map((s) => ({ id: s, label: s === "ALL" ? "All Lessons" : statusLabel(s) }))} />

      <TabPanel idBase="lessons" value={statusFilter} className="space-y-4 xl:space-y-5">
        {notice && <p role={notice.ok ? "status" : "alert"} className={notice.ok ? noteOk : noteError}>{notice.text}</p>}
        {failed && <p role="alert" className={noteError}>The lessons could not be loaded. Please try again.</p>}
        {loading && <p className="flex items-center gap-2 text-sm text-slate-600"><Loader2 className="w-4 h-4 animate-spin" />Loading lessons…</p>}

        {!loading && !failed && units.length === 0 && (
          <Panel>
            <div className="py-10 text-center">
              <BookOpen aria-hidden="true" className="w-9 h-9 text-tuklas-primary mx-auto" />
              <p className="mt-3 text-base font-bold text-tuklas-topbar">{statusFilter === "ALL" ? "No lessons yet" : `No lessons with the status "${statusLabel(statusFilter)}"`}</p>
              <p className="mt-1 mb-5 text-sm text-slate-600">Write your first lesson, or import one from a Word or PDF file.</p>
              <button type="button" onClick={() => handleNav("/teacher/lessons/new")} className={btnPrimary}><Plus className="w-4 h-4" />New Lesson</button>
            </div>
          </Panel>
        )}

        {units.map((unit) => (
          <Panel key={unit.key} title={unit.label} action={<span className="text-sm text-slate-600 whitespace-nowrap">{count(unit.lessons.length, "lesson")}</span>}>
            <ul className="divide-y divide-[#E8EEFB]">
              {unit.lessons.map((lesson) => {
                const next = NEXT_STEP[lesson.status];
                const mine = user?.role === "ADMIN" || !lesson.authorId || lesson.authorId === user?.id; // the server lets a teacher change only their own lessons
                const facts = [lessonDay(lesson.title), `${lesson.estimatedMinutes} min`, count(lesson.contentBlocks?.length ?? 0, "section"), count(lesson.resources?.length ?? 0, "video or file", "videos and files")].filter(Boolean);
                const view = () => handleNav(`/teacher/lessons/${lesson.id}/preview`);
                return (
                  <li key={lesson.id} className="flex flex-col md:flex-row md:items-center gap-x-4 gap-y-2.5 py-3 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span aria-hidden="true" className="mt-0.5 w-9 h-9 rounded-full bg-[#E7EEFD] text-tuklas-primary text-sm font-bold flex items-center justify-center shrink-0">{lesson.sequenceOrder}</span>
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{shortLessonTitle(lesson.title)}</h3>
                        <p className="mt-0.5 text-sm text-slate-600">{facts.join(" • ")}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 max-md:pl-12 md:justify-end">
                      <StatusPill status={lesson.status} />
                      {!mine && <span className="text-sm text-slate-600">By another teacher</span>}
                      {mine && next && <button type="button" onClick={() => handleStatusTransition(lesson, next.to)} className={btnPrimary}>{next.label}</button>}
                      {mine && <button type="button" onClick={() => handleNav(`/teacher/lessons/${lesson.id}/edit`)} aria-label={`Edit ${lesson.title}`} className={btnOutline}>Edit</button>}
                      {!mine && <button type="button" onClick={view} aria-label={`View ${lesson.title} as a learner`} className={btnOutline}>View as Learner</button>}
                      {mine && (
                        <MoreMenu
                          label={`More for ${lesson.title}`}
                          actions={[
                            { label: "View as Learner", onSelect: view },
                            { label: "Delete Lesson", onSelect: () => handleDelete(lesson), danger: true },
                          ]}
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        ))}
      </TabPanel>
    </StaffPage>
  );
}
