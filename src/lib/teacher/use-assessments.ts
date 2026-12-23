import { useCallback, useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";
import { CompetencyInfo, listCompetencies } from "@/lib/curriculum/competency-list";

export interface TeacherAssessment { id: string; title: string; description?: string; type: string; status: string; itemCount: number; totalPoints: number; timeLimitMinutes?: number; passingScorePercent: number; assignedClassIds?: string[]; createdAt: string }
export interface BankQuestion { id: string; prompt: string; type: string; status?: string; difficulty?: string; skillId?: string | null; skill?: { title?: string } | null }
export interface TeacherClassInfo { id: string; name: string; totalStudents: number }

/** What the builder form holds. `picked` is question id -> points. */
export interface AssessmentDraft { title: string; type: string; description: string; timeLimit: string; passing: string; picked: Record<string, number> }
export const EMPTY_ASSESSMENT: AssessmentDraft = { title: "", type: "FORMATIVE", description: "", timeLimit: "", passing: "70", picked: {} };

export const ASSESSMENT_KINDS: Array<[string, string]> = [["PRE_TEST", "Pre-test (once only, answers hidden)"], ["POST_TEST", "Post-test (once only, answers hidden)"], ["FORMATIVE", "Quiz (can retake)"], ["SUMMATIVE", "Test (can retake)"], ["DIAGNOSTIC", "Diagnostic (can retake)"], ["PRACTICE", "Practice (can retake)"]];

export interface AssessmentNotice { ok: boolean; text: string }

const message = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);
const dueDate = (day: string) => (day ? new Date(day + "T23:59:00").toISOString() : undefined);

/** The teacher's assessments with the actions on them. The server checks every action again. */
export function useAssessments() {
  const [list, setList] = useState<TeacherAssessment[] | null>(null);
  const [classes, setClasses] = useState<TeacherClassInfo[] | null>(null);
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [competencies, setCompetencies] = useState<CompetencyInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<AssessmentNotice | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [a, c, q, k] = await Promise.all([authFetch("/api/teacher/assessments"), authFetch("/api/teacher/classes"), authFetch("/api/questions"), authFetch("/api/curriculum")]);
      const aj = await a.json().catch(() => ({}));
      if (!a.ok) throw new Error(aj.error || "Could not load assessments");
      setClasses(c.ok ? ((await c.json()).data || []).map((x: any) => ({ id: x.id, name: x.name, totalStudents: x.totalStudents ?? 0 })) : []);
      if (q.ok) setQuestions(((await q.json()).data || []).filter((x: BankQuestion) => x.status === undefined || x.status === "PUBLISHED"));
      if (k.ok) setCompetencies(listCompetencies((await k.json()).data));
      setList(aj.data || []);
      setError(null);
    } catch (e) {
      setError(message(e, "Could not load assessments"));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const call = async (path: string, body?: unknown) => {
    const res = await authFetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Something went wrong");
    return json;
  };
  const say = (ok: boolean, text: string) => setNotice({ ok, text });

  /** Runs one action: shows how it went, reads the list again and tells whether it worked. */
  const run = async (work: () => Promise<string>, fallback: string): Promise<boolean> => {
    setBusy(true); setNotice(null);
    let ok = true;
    try { say(true, await work()); } catch (err) { ok = false; say(false, message(err, fallback)); }
    await load();
    setBusy(false);
    return ok;
  };

  const save = async (d: AssessmentDraft): Promise<string> =>
    (await call("/api/teacher/assessments", {
      title: d.title, type: d.type, description: d.description || undefined, passingScorePercent: Number(d.passing),
      timeLimitMinutes: d.timeLimit ? Number(d.timeLimit) : undefined,
      questions: Object.entries(d.picked).map(([questionId, points]) => ({ questionId, points })),
    })).data.id;

  const create = (d: AssessmentDraft) => run(async () => { await save(d); return "Created as a draft. Publish it, then assign it to a class."; }, "Could not create");

  const publish = (a: TeacherAssessment) => run(async () => { await call(`/api/teacher/assessments/${a.id}/publish`); return `"${a.title}" is published. Assign it to a class so students can see it.`; }, "Could not publish");

  const archive = async (a: TeacherAssessment) => {
    if (!window.confirm(`Archive "${a.title}"? Students will no longer see it. Results are kept.`)) return false;
    return run(async () => { await call(`/api/teacher/assessments/${a.id}/archive`); return `"${a.title}" is archived.`; }, "Could not archive");
  };

  const assign = (assessmentId: string, classroomId: string, due: string) =>
    run(async () => { await call(`/api/teacher/assessments/${assessmentId}/assign`, { classroomId, dueDate: dueDate(due) }); return "Assigned. Students in that class can now see it."; }, "Could not assign");

  /** The quick builder: the same three steps one after the other. If a later step fails, the earlier ones stay and the message says so. */
  const createPublishAssign = (d: AssessmentDraft, classroomId: string, due: string) =>
    run(async () => {
      const id = await save(d);
      try { await call(`/api/teacher/assessments/${id}/publish`); } catch (err) { throw new Error(`"${d.title}" is saved as a draft, but it could not be published: ${message(err, "please try again")}`); }
      try { await call(`/api/teacher/assessments/${id}/assign`, { classroomId, dueDate: dueDate(due) }); } catch (err) { throw new Error(`"${d.title}" is published, but it could not be assigned: ${message(err, "please try again")}`); }
      return `"${d.title}" is published and assigned. Students in that class can now see it.`;
    }, "Could not create");

  return { list, classes, questions, competencies, error, notice, setNotice, busy, load, create, publish, archive, assign, createPublishAssign };
}

export type Assessments = ReturnType<typeof useAssessments>;

export interface AssessmentResults {
  assessment: { id: string; title: string; type: string; status: string; itemCount: number; totalPoints: number; passingScorePercent: number };
  summary: { assigned: number; completed: number; inProgress: number; notStarted: number; meanScorePercent: number | null; passRate: number | null };
  students: Array<{ studentId: string; name: string; status: string; attempts: number; scorePercent: number | null; isPassed: boolean | null; submittedAt: string | null }>;
  items: Array<{ itemId: string; prompt: string; answered: number; accuracy: number | null }>;
}

/** Results of the given assessments, read once each. A value of "error" means they could not be read. `version` reads them again. */
export function useAssessmentResults(ids: string[], version: unknown = 0) {
  const [results, setResults] = useState<Record<string, AssessmentResults | "error">>({});
  const wanted = ids.join(",");
  useEffect(() => {
    let alive = true;
    for (const id of wanted ? wanted.split(",") : []) {
      authFetch(`/api/teacher/assessments/${id}/results`)
        .then(async (res) => { const json = await res.json().catch(() => ({})); if (!res.ok || !json.data) throw new Error(); return json.data as AssessmentResults; })
        .then((data) => { if (alive) setResults((r) => ({ ...r, [id]: data })); })
        .catch(() => { if (alive) setResults((r) => ({ ...r, [id]: r[id] ?? "error" })); });
    }
    return () => { alive = false; };
  }, [wanted, version]);
  return results;
}

/** The learners of one class (ids only), to read an assessment's results for that class alone. */
export function useClassLearnerIds(classId: string) {
  const [learners, setLearners] = useState<{ classId: string; ids: Set<string> } | null>(null);
  useEffect(() => {
    if (!classId) return;
    let alive = true;
    authFetch(`/api/teacher/classes/${classId}`)
      .then(async (res) => (res.ok ? (await res.json()).data : null))
      .then((data) => { if (alive && data) setLearners({ classId, ids: new Set((data.students || []).map((s: any) => s.id)) }); })
      .catch(() => {});
    return () => { alive = false; };
  }, [classId]);
  return learners && learners.classId === classId ? learners.ids : null;
}
