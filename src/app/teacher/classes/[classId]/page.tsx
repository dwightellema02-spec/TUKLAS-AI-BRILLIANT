import React, { useState, useEffect, useRef } from "react";
import { CalendarDays, Check, Copy, FileDown, Gauge, GraduationCap, Users } from "lucide-react";
import { authFetch } from "@/lib/auth/auth-context";
import { MasteryDistributionCard, StudentTable } from "@/components/teacher";
import { AssignmentDialog, AssignmentsPanel, ClassAssignment } from "@/components/teacher/classroom/Assignments";
import { AddLearnersPanel, ClassCodePanel } from "@/components/teacher/classroom/ClassCode";
import { LessonAccessPanel } from "@/components/teacher/classroom/LessonAccess";
import { RmaResults } from "@/components/teacher/classroom/RmaResults";
import { Chip, StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnOutline, btnPrimary, noteError, noteWarn } from "@/components/ui/styles";
import type { StudentListItemDTO } from "@/lib/teacher/teacher-types";
import { rmaNumber, useClassRma } from "@/lib/teacher/use-class-rma";
import { useLessonAccess } from "@/lib/teacher/use-lesson-access";

const TABS = ["roster", "rma", "access", "assignments", "mastery"] as const;
type ClassTab = (typeof TABS)[number];

export interface TeacherClassDetailPageProps {
  classId: string;
  onNavigate?: (path: string) => void;
}

export default function TeacherClassDetailPage({
  classId,
  onNavigate,
}: TeacherClassDetailPageProps) {
  const [classData, setClassData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Assignment Modal
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  const [lessons, setLessons] = useState<Array<{ id: string; title: string }>>([]);
  const [assignmentLessonId, setAssignmentLessonId] = useState("");
  const [practiceSets, setPracticeSets] = useState<Array<{ id: string; title: string }>>([]);
  const [assignmentPracticeId, setAssignmentPracticeId] = useState("");
  const [assignmentDue, setAssignmentDue] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [emailsText, setEmailsText] = useState("");
  const [rosterResults, setRosterResults] = useState<Array<{ email: string; status: string }>>([]);
  const [manageError, setManageError] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);
  const [rosterSearch, setRosterSearch] = useState("");

  const callApi = async (url: string, method: string, body?: unknown) => {
    setManageError(null);
    const res = await authFetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setManageError(json.error || "That action failed");
      return null;
    }
    return json;
  };

  // Guardian consent (students under 18), recorded by the teacher. The roster has the saved values; only what was ticked since
  // the class was read is kept here, so the boxes are right from the first moment.
  const [ticked, setTicked] = useState<{ since: unknown; values: Record<string, boolean> }>({ since: null, values: {} });
  const guardianConsent: Record<string, boolean> = {
    ...Object.fromEntries((classData?.students || []).map((s: any) => [s.id, !!s.guardianConsent])),
    ...(ticked.since === classData ? ticked.values : {}),
  };
  const setConsent = async (studentId: string, given: boolean) => {
    const mark = (value: boolean) => setTicked((t) => ({ since: classData, values: { ...(t.since === classData ? t.values : {}), [studentId]: value } }));
    mark(given);
    if (!(await callApi(`/api/teacher/students/${studentId}/guardian-consent`, "POST", { given }))) mark(!given);
  };

  const handleAddStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    const emails = emailsText.split(/[\s,;]+/).filter(Boolean);
    if (emails.length === 0) return;
    const json = await callApi(`/api/teacher/classes/${classId}/students`, "POST", { emails });
    if (json) {
      setRosterResults(json.data);
      setEmailsText("");
      fetchClassDetail(true);
    }
  };

  const handleRemove = async (studentId: string, name: string) => {
    if (!window.confirm(`Remove ${name} from this class?`)) return;
    if (await callApi(`/api/teacher/classes/${classId}/students/${studentId}`, "DELETE")) fetchClassDetail(true);
  };

  const handleRegenerate = async () => {
    if (!window.confirm("Generate a new code? The old code will stop working.")) return;
    if (await callApi(`/api/teacher/classes/${classId}/join-code/regenerate`, "POST")) fetchClassDetail(true);
  };

  const handleUpdate = async (patch: Record<string, unknown>) => {
    if (await callApi(`/api/teacher/classes/${classId}`, "PATCH", patch)) fetchClassDetail(true);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(classData.classroom.joinCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 1500);
    } catch {
      /* clipboard unavailable; the code is visible on screen */
    }
  };

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchClassDetail = async (quiet = false) => {
    if (!quiet) setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/teacher/classes/${classId}`);
      if (!res.ok) {
        if (res.status === 403) throw new Error("Forbidden: You are not authorized to view this class.");
        throw new Error("Failed to load class details");
      }
      const json = await res.json();
      setClassData(json.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error fetching class");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassDetail();
  }, [classId]);

  useEffect(() => {
    authFetch("/api/lessons?status=PUBLISHED")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => setLessons((j.data || []).map((l: any) => ({ id: l.id, title: l.title }))))
      .catch(() => setLessons([]));
  }, []);

  useEffect(() => {
    authFetch("/api/practice-sets?status=PUBLISHED")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => setPracticeSets((j.data || []).map((p: any) => ({ id: p.id, title: p.title }))))
      .catch(() => setPracticeSets([]));
  }, []);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) return;
    if (!assignmentLessonId && !assignmentPracticeId) {
      setAssignmentError("Choose a published lesson or a practice set to assign.");
      return;
    }
    const due = assignmentDue ? new Date(`${assignmentDue}T23:59:00`) : null;
    if (due && Number.isNaN(due.getTime())) {
      setAssignmentError("The due date is not valid.");
      return;
    }

    setSubmittingAssignment(true);
    setAssignmentError(null);
    try {
      const res = await authFetch(`/api/teacher/classes/${classId}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assignmentTitle,
          description: assignmentDesc,
          lessonId: assignmentLessonId || undefined,
          practiceSetId: assignmentPracticeId || undefined,
          dueDate: due ? due.toISOString() : undefined,
        }),
      });

      if (res.ok) {
        setAssignmentTitle("");
        setAssignmentDesc("");
        setAssignmentLessonId("");
        setAssignmentPracticeId("");
        setAssignmentModalOpen(false);
        fetchClassDetail(true);
      } else {
        const json = await res.json().catch(() => ({}));
        setAssignmentError(json.error || "Could not create the assignment");
      }
    } catch (err) {
      console.warn("Assignment creation error:", err);
    } finally {
      setSubmittingAssignment(false);
    }
  };

  // Once the class is known: its RMA results when it has learners, otherwise the roster (that is where learners are added).
  const learners: StudentListItemDTO[] = classData?.students || [];
  const rma = useClassRma(classId, classData ? learners.length : null);
  const access = useLessonAccess(classId);
  const [chosenTab, setChosenTab] = useState<ClassTab | null>(() => {
    const asked = new URLSearchParams(window.location.search).get("tab");
    return TABS.includes(asked as ClassTab) ? (asked as ClassTab) : null;
  });
  const firstTab = useRef<ClassTab | null>(null);
  if (classData && !firstTab.current) firstTab.current = learners.length > 0 ? "rma" : "roster";
  const tab: ClassTab = chosenTab ?? firstTab.current ?? "roster";
  const showTab = (next: ClassTab) => {
    if (tab === "rma" && next !== "rma" && rma.changed && !window.confirm("The RMA results you typed are not saved yet. Leave them?")) return;
    setChosenTab(next);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?tab=${next}`); // a reload keeps the same tab
  };

  const crumbs = [{ label: "Classes", path: "/teacher/classes" }];
  if (loading) return <PageState loading title="Loading your class" />;
  if (error || !classData) {
    return (
      <PageState
        icon={<GraduationCap />}
        title="This class could not be opened"
        text={error ?? undefined}
        onRetry={() => fetchClassDetail()}
        action={<button type="button" onClick={() => handleNav("/teacher/classes")} className={btnOutline}>Back to Classes</button>}
      />
    );
  }

  const { classroom } = classData;
  const assignments: ClassAssignment[] = classData.assignments || [];
  const active = assignments.filter((a) => !a.dueDate || new Date(a.dueDate).getTime() >= Date.now()).length;
  const archived = !!classroom.archivedAt;
  const summary = rma.view?.summary;
  const latest = summary?.EOSY.mps != null ? "EOSY" : summary?.BOSY.mps != null ? "BOSY" : null;
  const query = rosterSearch.trim().toLowerCase();
  const shownLearners = learners.filter((s) => !query || s.name.toLowerCase().includes(query) || s.email.toLowerCase().includes(query));

  return (
    <StaffPage>
      <StaffHead
        crumbs={[...crumbs, { label: `${classroom.name} (${classroom.subject})` }]}
        onNavigate={handleNav}
        title={`${classroom.name} • S.Y. ${classroom.schoolYear}`}
        beside={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="inline-flex items-center gap-2 h-9 pl-3 pr-1 rounded-lg border border-[#C5CFE3] bg-[#E9EDF6] text-[15px] text-tuklas-topbar">
              Class Code: <b data-testid="join-code">{classroom.joinCode || "------"}</b>
              <button type="button" onClick={copyCode} aria-label={codeCopied ? "Class code copied" : "Copy the class code"} title="Copy" className="w-7 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-white hover:text-tuklas-primary">{codeCopied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}</button>
            </span>
            <span className="text-[15px] text-slate-600">{archived ? "This class is archived" : !classroom.joinCodeActive ? "The code is off" : codeCopied ? "Copied" : "Share with learners to join"}</span>
          </span>
        }
        chips={<>
          <Chip icon={<Users />}>{learners.length} Learner{learners.length === 1 ? "" : "s"}</Chip>
          <Chip icon={<CalendarDays />}>{active} Active Assignment{active === 1 ? "" : "s"}</Chip>
          {latest && <Chip icon={<Gauge />}>{latest} MPS: {rmaNumber(summary![latest].mps, "%")}</Chip>}
        </>}
        actions={<>
          <button type="button" onClick={() => showTab("access")} className={btnOutline}>Manage Lesson Access</button>
          <button type="button" onClick={rma.exportCsv} disabled={!rma.view} data-testid="rma-export" className={`${btnPrimary} max-sm:w-full`}><FileDown className="w-4 h-4 shrink-0" />Export RMA Recording Sheet (Coded • No Names)</button>
        </>}
      />

      {archived && <p className={`${noteWarn} mt-4`}>This class is archived. Learners cannot see it and the roster is read-only.</p>}
      {manageError && <p role="alert" className={`${noteError} mt-4`}>{manageError}</p>}

      <Tabs
        className="mt-5 xl:mt-6"
        idBase="class"
        label="Class"
        value={tab}
        onChange={showTab}
        items={[
          { id: "roster", label: `Roster & Activity (${learners.length})` },
          { id: "rma", label: "RMA Phase 52 Results" },
          { id: "access", label: "Lesson Access" },
          { id: "assignments", label: "Assignments & Tasks" },
          { id: "mastery", label: "Mastery Spread" },
        ]}
      />

      <TabPanel idBase="class" value={tab} className="mt-5">
        {tab === "roster" && (
          <div className="grid gap-5 min-[1600px]:grid-cols-[minmax(0,2.7fr)_minmax(0,1fr)] items-start">
            <div className={`min-w-0 ${learners.length === 0 ? "max-[1599px]:order-last" : ""}`}>
              <StudentTable
                title={<>Enrolled Learners <span className="font-medium text-slate-500">({learners.length})</span></>}
                students={shownLearners}
                total={learners.length}
                page={1}
                totalPages={1}
                search={rosterSearch}
                onSearchChange={setRosterSearch}
                onPageChange={() => {}}
                onSelectStudent={(studentId) => handleNav(`/teacher/students/${studentId}`)}
                hideClass
                consent={{ values: guardianConsent, onChange: setConsent }}
                onRemove={handleRemove}
              />
            </div>
            <div className="grid gap-5 md:max-[1599px]:grid-cols-2 items-start">
              <ClassCodePanel code={classroom.joinCode} active={!!classroom.joinCodeActive} archived={archived} copied={codeCopied} onCopy={copyCode} onNew={handleRegenerate} onToggle={() => handleUpdate({ joinCodeActive: !classroom.joinCodeActive })} onArchive={() => handleUpdate({ archived: !classroom.archivedAt })} />
              <AddLearnersPanel value={emailsText} onChange={setEmailsText} onSubmit={handleAddStudents} results={rosterResults} />
            </div>
          </div>
        )}
        {tab === "rma" && <RmaResults rma={rma} access={access} onShowLessons={() => showTab("access")} />}
        {tab === "access" && <LessonAccessPanel access={access} learners={learners.map((s) => ({ id: s.id, name: s.name }))} readOnly={archived} />}
        {tab === "assignments" && <AssignmentsPanel assignments={assignments} lessons={lessons} practiceSets={practiceSets} onCreate={() => setAssignmentModalOpen(true)} readOnly={archived} />}
        {tab === "mastery" && <MasteryDistributionCard distribution={classData.masteryDistribution || []} />}
      </TabPanel>

      {assignmentModalOpen && (
        <AssignmentDialog
          title={assignmentTitle} setTitle={setAssignmentTitle}
          description={assignmentDesc} setDescription={setAssignmentDesc}
          lessonId={assignmentLessonId} setLessonId={setAssignmentLessonId}
          practiceSetId={assignmentPracticeId} setPracticeSetId={setAssignmentPracticeId}
          due={assignmentDue} setDue={setAssignmentDue}
          lessons={lessons} practiceSets={practiceSets}
          error={assignmentError} busy={submittingAssignment}
          onSubmit={handleCreateAssignment} onClose={() => setAssignmentModalOpen(false)}
        />
      )}
    </StaffPage>
  );
}
