import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";

export type RmaPeriod = "BOSY" | "EOSY";
export interface RmaEntry { score: number | null; totalItems: number | null; percent: number | null; proficiencyLevel: string | null; notes: string | null }
export interface RmaLevelCount { level: string; count: number; percent: number; known: boolean }
export interface RmaPeriodSummary { enrolled: number; recorded: number; notRecorded: number; withScore: number; meanScore: number | null; commonTotalItems: number | null; mps: number | null; meanPercent: number | null; withClassification: number; levels: RmaLevelCount[] }
export interface RmaCompetency { id: string; code: string; statement: string; unitTitle: string; termNumber: number | null }
export interface RmaLearner { id: string; name: string; code: string; BOSY: RmaEntry | null; EOSY: RmaEntry | null }
export interface RmaView {
  classroom: { id: string; name: string; schoolYear: string; archived: boolean };
  knownLevels: string[];
  competencies: RmaCompetency[];
  focus: Record<RmaPeriod, string[]>;
  students: RmaLearner[];
  summary: { BOSY: RmaPeriodSummary; EOSY: RmaPeriodSummary; change: { matched: number; meanBosy: number | null; meanEosy: number | null; meanChange: number | null; sameTotalItems: boolean; classifiedBoth: number; movedUp: number; stayed: number; movedDown: number } };
}
/** What is typed in the form for one learner and period, before it is saved. */
export interface RmaDraft { score: string; totalItems: string; level: string; otherLevel: string; notes: string }

/** The choice in the classification list that lets the teacher type the label as written on the record. */
export const RMA_OTHER = "__other";
export const RMA_PERIOD_NAME: Record<RmaPeriod, string> = { BOSY: "Beginning of School Year (BOSY)", EOSY: "End of School Year (EOSY)" };
export const EMPTY_DRAFT: RmaDraft = { score: "", totalItems: "", level: "", otherLevel: "", notes: "" };
/** Up to two decimals, without trailing zeros (52.5, not 52.50). */
export const rmaNumber = (n: number | null, suffix = "") => (n === null ? "—" : `${Number(n.toFixed(2))}${suffix}`);

export function toDraft(e: RmaEntry | null, knownLevels: string[]): RmaDraft {
  const known = !!e?.proficiencyLevel && knownLevels.includes(e.proficiencyLevel);
  return {
    score: e?.score?.toString() ?? "",
    totalItems: e?.totalItems?.toString() ?? "",
    level: !e?.proficiencyLevel ? "" : known ? e.proficiencyLevel : RMA_OTHER,
    otherLevel: e?.proficiencyLevel && !known ? e.proficiencyLevel : "",
    notes: e?.notes ?? "",
  };
}
const sameDraft = (a: RmaDraft, b: RmaDraft) => a.score === b.score && a.totalItems === b.totalItems && a.level === b.level && a.otherLevel === b.otherLevel && a.notes === b.notes;
const toRow = (studentId: string, d: RmaDraft, classItems: string) => ({ studentId, score: d.score.trim(), totalItems: d.totalItems.trim() || classItems.trim(), proficiencyLevel: d.level === RMA_OTHER ? d.otherLevel : d.level, notes: d.notes });

/**
 * Phase 52: a class's Rapid Mathematics Assessment results. The teacher copies each learner's score and classification from the
 * school's official record and marks the competencies the results showed as weak; the server keeps them and works out the
 * summary. `learners` is the size of the class (null until it is known), so that the list is read again after someone joins or leaves.
 */
export function useClassRma(classId: string, learners: number | null) {
  const [view, setView] = useState<RmaView | null>(null);
  const [period, setPeriod] = useState<RmaPeriod>("BOSY");
  const [drafts, setDrafts] = useState<Record<string, RmaDraft>>({});
  const [classItems, setClassItems] = useState("");
  const [focus, setFocus] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fillDrafts = useCallback((v: RmaView, p: RmaPeriod) => {
    setDrafts(Object.fromEntries(v.students.map((s) => [s.id, toDraft(s[p], v.knownLevels)])));
    setClassItems(v.summary[p].commonTotalItems?.toString() ?? "");
    setFocus(v.focus[p]);
  }, []);

  const periodRef = useRef<RmaPeriod>("BOSY");
  const load = useCallback(async () => {
    const res = await authFetch(`/api/teacher/classes/${classId}/rma`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(json.error || "Could not load the RMA results"); return; }
    setView(json.data);
    fillDrafts(json.data, periodRef.current);
  }, [classId, fillDrafts]);
  useEffect(() => { if (learners !== null) load(); }, [load, learners]);

  const switchPeriod = (p: RmaPeriod) => { periodRef.current = p; setPeriod(p); setNotice(null); setError(null); if (view) fillDrafts(view, p); };
  const setDraft = (id: string, patch: Partial<RmaDraft>) => setDrafts((d) => ({ ...d, [id]: { ...(d[id] ?? EMPTY_DRAFT), ...patch } }));
  /** Something typed in the class form has not been saved yet. */
  const changed = useMemo(() => !!view && view.students.some((s) => drafts[s.id] && !sameDraft(drafts[s.id], toDraft(s[period], view.knownLevels))), [view, drafts, period]);
  const resetDrafts = () => { if (view) fillDrafts(view, period); };

  const put = async (body: Record<string, unknown>): Promise<{ data: RmaView; saved: number; cleared: number } | null> => {
    const res = await authFetch(`/api/teacher/classes/${classId}/rma`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(json.error || "The results were not saved"); return null; }
    setView(json.data);
    return json;
  };
  const savedText = (saved: number, cleared: number) => `Saved ${saved} result${saved === 1 ? "" : "s"}${cleared ? `, removed ${cleared}` : ""}.`;
  const run = async (work: () => Promise<boolean>): Promise<boolean> => {
    setBusy(true); setError(null); setNotice(null);
    try { return await work(); } catch { setError("The results were not saved. Check your connection and try again."); return false; } finally { setBusy(false); }
  };

  /** Save the whole class for the chosen period, together with its weak competencies. */
  const save = () => run(async () => {
    if (!view) return false;
    const json = await put({ period, results: view.students.map((s) => toRow(s.id, drafts[s.id] ?? EMPTY_DRAFT, classItems)), focusCompetencyIds: focus });
    if (!json) return false;
    fillDrafts(json.data, period);
    setNotice(savedText(json.saved, json.cleared));
    return true;
  });

  /** Save only the weak competencies of the chosen period. Scores being typed stay as they are. */
  const saveFocus = () => run(async () => {
    const json = await put({ period, focusCompetencyIds: focus });
    if (!json) return false;
    setFocus(json.data.focus[period]);
    setNotice(`Saved the weak competencies for ${period}.`);
    return true;
  });

  /** Save one learner's results. Only a period that was changed is sent. */
  const saveLearner = (studentId: string, next: Record<RmaPeriod, RmaDraft>) => run(async () => {
    const learner = view?.students.find((s) => s.id === studentId);
    if (!view || !learner) return false;
    let saved = 0, cleared = 0, latest: RmaView | null = null;
    for (const p of ["BOSY", "EOSY"] as RmaPeriod[]) {
      if (sameDraft(next[p], toDraft(learner[p], view.knownLevels))) continue;
      const json = await put({ period: p, results: [toRow(studentId, next[p], view.summary[p].commonTotalItems?.toString() ?? "")] });
      if (!json) return false;
      saved += json.saved; cleared += json.cleared; latest = json.data;
    }
    if (latest) fillDrafts(latest, period);
    setNotice(latest ? savedText(saved, cleared) : "Nothing was changed.");
    return true;
  });

  /** The RMA Data Recording Sheet as a file: codes in place of names, no notes. */
  const exportCsv = async () => {
    setError(null);
    const res = await authFetch(`/api/teacher/classes/${classId}/rma/export`);
    if (!res.ok) { const j = await res.json().catch(() => ({})); setError(j.error || "Export failed"); return; }
    const blob = await res.blob();
    const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") || "")?.[1] || "rma-results.csv";
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return { view, period, switchPeriod, drafts, setDraft, resetDrafts, changed, classItems, setClassItems, focus, setFocus, error, setError, notice, busy, save, saveFocus, saveLearner, exportCsv, readOnly: !!view?.classroom.archived };
}
export type ClassRma = ReturnType<typeof useClassRma>;
