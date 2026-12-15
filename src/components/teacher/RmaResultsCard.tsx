import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ClipboardList, Download, Save } from "lucide-react";
import { authFetch } from "@/lib/auth/auth-context";

type Period = "BOSY" | "EOSY";
interface Entry { score: number | null; totalItems: number | null; percent: number | null; proficiencyLevel: string | null; notes: string | null }
interface LevelCount { level: string; count: number; percent: number; known: boolean }
interface PeriodSummary { enrolled: number; recorded: number; notRecorded: number; withScore: number; meanScore: number | null; commonTotalItems: number | null; mps: number | null; meanPercent: number | null; withClassification: number; levels: LevelCount[] }
interface View {
  classroom: { id: string; name: string; schoolYear: string; archived: boolean };
  knownLevels: string[];
  competencies: Array<{ id: string; code: string; statement: string; unitTitle: string; termNumber: number | null }>;
  focus: Record<Period, string[]>;
  students: Array<{ id: string; name: string; code: string; BOSY: Entry | null; EOSY: Entry | null }>;
  summary: { BOSY: PeriodSummary; EOSY: PeriodSummary; change: { matched: number; meanBosy: number | null; meanEosy: number | null; meanChange: number | null; sameTotalItems: boolean; classifiedBoth: number; movedUp: number; stayed: number; movedDown: number } };
}
interface Draft { score: string; totalItems: string; level: string; otherLevel: string; notes: string }

const OTHER = "__other";
const PERIOD_LABEL: Record<Period, string> = { BOSY: "Beginning of School Year (BOSY)", EOSY: "End of School Year (EOSY)" };
// up to two decimals, without trailing zeros (52.5, not 52.50)
const fmt = (n: number | null, suffix = "") => (n === null ? "—" : `${Number(n.toFixed(2))}${suffix}`);

/**
 * Phase 52: the class teacher copies each learner's Rapid Mathematics Assessment result from the school's official record
 * (score, number of items, and the proficiency classification exactly as written) and marks the competencies the class's
 * results showed as weak. The summary follows the study's plan: frequency and percentage per classification, mean score and
 * Mean Percentage Score, for BOSY and EOSY separately. The export replaces names with codes.
 */
export function RmaResultsCard({ classId }: { classId: string }) {
  const [view, setView] = useState<View | null>(null);
  const [period, setPeriod] = useState<Period>("BOSY");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [classItems, setClassItems] = useState("");
  const [focus, setFocus] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showTopics, setShowTopics] = useState(false);

  const fillDrafts = useCallback((v: View, p: Period) => {
    const d: Record<string, Draft> = {};
    for (const s of v.students) {
      const e = s[p];
      const known = e?.proficiencyLevel && v.knownLevels.includes(e.proficiencyLevel);
      d[s.id] = {
        score: e?.score?.toString() ?? "",
        totalItems: e?.totalItems?.toString() ?? "",
        level: !e?.proficiencyLevel ? "" : known ? e.proficiencyLevel : OTHER,
        otherLevel: e?.proficiencyLevel && !known ? e.proficiencyLevel : "",
        notes: e?.notes ?? "",
      };
    }
    setDrafts(d);
    setClassItems(v.summary[p].commonTotalItems?.toString() ?? "");
    setFocus(v.focus[p]);
  }, []);

  const periodRef = useRef<Period>("BOSY");
  const load = useCallback(async () => {
    const res = await authFetch(`/api/teacher/classes/${classId}/rma`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(json.error || "Could not load the RMA results"); return; }
    setView(json.data);
    fillDrafts(json.data, periodRef.current);
  }, [classId, fillDrafts]);
  useEffect(() => { load(); }, [load]);

  const switchPeriod = (p: Period) => { periodRef.current = p; setPeriod(p); setNotice(null); setError(null); if (view) fillDrafts(view, p); };
  const setDraft = (id: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  const save = async () => {
    if (!view) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      const results = view.students.map((s) => {
        const d = drafts[s.id];
        const level = d.level === OTHER ? d.otherLevel : d.level;
        return { studentId: s.id, score: d.score.trim(), totalItems: (d.totalItems.trim() || classItems.trim()), proficiencyLevel: level, notes: d.notes };
      });
      const res = await authFetch(`/api/teacher/classes/${classId}/rma`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ period, results, focusCompetencyIds: focus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error || "The results were not saved"); return; }
      setView(json.data);
      fillDrafts(json.data, period);
      setNotice(`Saved ${json.saved} result${json.saved === 1 ? "" : "s"}${json.cleared ? `, removed ${json.cleared}` : ""}.`);
    } finally { setBusy(false); }
  };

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

  const summary = view?.summary[period];
  const competencyById = useMemo(() => new Map((view?.competencies ?? []).map((c) => [c.id, c])), [view]);
  const readOnly = !!view?.classroom.archived;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4" data-testid="rma-card">
      <div className="pb-3 border-b border-slate-100 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><ClipboardList className="w-4 h-4 text-teal-600" /><span>Rapid Mathematics Assessment (RMA) results</span></h2>
          <p className="text-xs text-slate-500 mt-1">Copy each learner's score and proficiency classification exactly as written on the school's official RMA record. Tuklas uses them to choose where each learner starts; once a learner practises, their own results take over. Learners never see their classification here.</p>
        </div>
        <button type="button" onClick={exportCsv} className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-teal-300 flex items-center gap-1.5" data-testid="rma-export"><Download className="w-3.5 h-3.5" />Export (coded, no names)</button>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="RMA period">
        {(["BOSY", "EOSY"] as Period[]).map((p) => (
          <button key={p} type="button" role="tab" aria-selected={period === p} onClick={() => switchPeriod(p)} data-testid={`rma-period-${p}`}
            className={`text-xs px-3 py-1.5 rounded-lg border ${period === p ? "bg-teal-50 border-teal-300 text-teal-800 font-bold" : "border-slate-200 text-slate-600"}`}>{PERIOD_LABEL[p]}</button>
        ))}
      </div>

      {error && <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">{error}</p>}
      {notice && <p role="status" className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2" data-testid="rma-notice">{notice}</p>}
      {readOnly && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">This class is archived. Restore it to change its RMA results.</p>}

      {!view ? <p className="text-xs text-slate-400">Loading RMA results...</p> : view.students.length === 0 ? <p className="text-xs text-slate-500">Add learners to the class first.</p> : (
        <>
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="rma-class-items" className="font-bold text-slate-700">Number of items in this RMA</label>
            <input id="rma-class-items" inputMode="numeric" value={classItems} onChange={(e) => setClassItems(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 40" className="w-20 border border-slate-200 rounded-lg px-2 py-1" disabled={readOnly} />
            <span className="text-slate-400">(used for any learner whose own number is left blank)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs" data-testid="rma-table">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-2 font-bold">Learner</th>
                  <th className="py-2 pr-2 font-bold">Score</th>
                  <th className="py-2 pr-2 font-bold">Items</th>
                  <th className="py-2 pr-2 font-bold">Classification (as recorded)</th>
                  <th className="py-2 pr-2 font-bold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {view.students.map((s) => {
                  const d = drafts[s.id] ?? { score: "", totalItems: "", level: "", otherLevel: "", notes: "" };
                  return (
                    <tr key={s.id} data-testid={`rma-row-${s.id}`}>
                      <td className="py-2 pr-2"><span className="text-slate-800">{s.name}</span><span className="block text-[10px] text-slate-400">{s.code}</span></td>
                      <td className="py-2 pr-2"><input aria-label={`Score of ${s.name}`} inputMode="numeric" value={d.score} onChange={(e) => setDraft(s.id, { score: e.target.value.replace(/[^\d]/g, "") })} className="w-16 border border-slate-200 rounded-lg px-2 py-1" disabled={readOnly} /></td>
                      <td className="py-2 pr-2"><input aria-label={`Number of items for ${s.name}`} inputMode="numeric" value={d.totalItems} placeholder={classItems || "—"} onChange={(e) => setDraft(s.id, { totalItems: e.target.value.replace(/[^\d]/g, "") })} className="w-16 border border-slate-200 rounded-lg px-2 py-1" disabled={readOnly} /></td>
                      <td className="py-2 pr-2">
                        <select aria-label={`Classification of ${s.name}`} value={d.level} onChange={(e) => setDraft(s.id, { level: e.target.value })} className="border border-slate-200 rounded-lg px-2 py-1 bg-white" disabled={readOnly}>
                          <option value="">— not recorded —</option>
                          {view.knownLevels.map((l) => <option key={l} value={l}>{l}</option>)}
                          <option value={OTHER}>Other (type it as written)</option>
                        </select>
                        {d.level === OTHER && <input aria-label={`Classification of ${s.name}, as written`} value={d.otherLevel} onChange={(e) => setDraft(s.id, { otherLevel: e.target.value })} className="mt-1 w-40 border border-slate-200 rounded-lg px-2 py-1 block" disabled={readOnly} />}
                      </td>
                      <td className="py-2 pr-2"><input aria-label={`Notes for ${s.name}`} value={d.notes} maxLength={300} onChange={(e) => setDraft(s.id, { notes: e.target.value })} className="w-40 border border-slate-200 rounded-lg px-2 py-1" disabled={readOnly} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <button type="button" onClick={() => setShowTopics((x) => !x)} aria-expanded={showTopics} className="text-xs font-bold text-slate-700 underline decoration-dotted" data-testid="rma-topics-toggle">
              Competencies the RMA showed as weak ({focus.length} marked)
            </button>
            {focus.length > 0 && !showTopics && <p className="text-[11px] text-slate-500">{focus.map((id) => competencyById.get(id)?.code).filter(Boolean).join(", ")}</p>}
            {showTopics && (
              <div className="max-h-56 overflow-y-auto border border-slate-100 rounded-xl p-2 space-y-1" data-testid="rma-topics">
                <p className="text-[11px] text-slate-500">Mark the competencies your class's RMA results (for example the school's item analysis) showed as weak. They become the learners' suggested starting topics.</p>
                {view.competencies.map((c) => (
                  <label key={c.id} className="flex items-start gap-2 text-xs text-slate-700">
                    <input type="checkbox" checked={focus.includes(c.id)} disabled={readOnly} onChange={(e) => setFocus((f) => (e.target.checked ? [...f, c.id] : f.filter((x) => x !== c.id)))} aria-label={`Mark ${c.code} as weak`} />
                    <span><span className="font-bold">{c.code}</span> {c.statement}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={save} disabled={busy || readOnly} className="text-xs px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold disabled:opacity-50 flex items-center gap-1.5" data-testid="rma-save">
            <Save className="w-3.5 h-3.5" />{busy ? "Saving..." : `Save ${period} results`}
          </button>

          {summary && (
            <div className="border-t border-slate-100 pt-3 space-y-2" data-testid={`rma-summary-${period}`}>
              <h3 className="text-xs font-bold text-slate-800">{PERIOD_LABEL[period]} summary</h3>
              <p className="text-xs text-slate-600">
                Recorded for <b>{summary.recorded}</b> of {summary.enrolled} learners · mean score <b data-testid="rma-mean">{fmt(summary.meanScore)}</b>
                {summary.commonTotalItems ? <> of {summary.commonTotalItems} · MPS <b data-testid="rma-mps">{fmt(summary.mps, "%")}</b></> : summary.meanPercent !== null ? <> · average percentage {fmt(summary.meanPercent, "%")} (the number of items differs, so no MPS)</> : null}
              </p>
              {summary.withClassification > 0 && (
                <table className="text-xs" data-testid="rma-levels">
                  <thead><tr className="text-slate-500"><th className="text-left pr-4 font-bold">Classification</th><th className="text-right pr-4 font-bold">Learners</th><th className="text-right font-bold">%</th></tr></thead>
                  <tbody>
                    {summary.levels.map((l) => (
                      <tr key={l.level}><td className="pr-4 text-slate-700">{l.level}{!l.known && <span className="text-slate-400"> (as recorded)</span>}</td><td className="pr-4 text-right">{l.count}</td><td className="text-right">{fmt(l.percent)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {view.summary.change.matched > 0 && (
                <p className="text-[11px] text-slate-500" data-testid="rma-change">
                  BOSY to EOSY, same {view.summary.change.matched} learner{view.summary.change.matched === 1 ? "" : "s"}: mean {fmt(view.summary.change.meanBosy)} → {fmt(view.summary.change.meanEosy)} ({view.summary.change.meanChange !== null && view.summary.change.meanChange >= 0 ? "+" : ""}{fmt(view.summary.change.meanChange)}){!view.summary.change.sameTotalItems && " — the number of items differs, compare with care"}
                  {view.summary.change.classifiedBoth > 0 && <> · classification up {view.summary.change.movedUp}, same {view.summary.change.stayed}, down {view.summary.change.movedDown}</>}. Descriptive only.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
