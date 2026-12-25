import React, { useMemo, useState } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { rmaLevelStyle } from "@/components/teacher/classroom/rma-style";
import { btnLink, btnOutline, field, selectField, tableWrap, td, th, tr } from "@/components/ui/styles";
import { ClassRma, RmaLearner } from "@/lib/teacher/use-class-rma";

const PER_PAGE = 7;
const recorded = (l: RmaLearner, p: "BOSY" | "EOSY") => !!l[p] && (l[p]!.score !== null || !!l[p]!.proficiencyLevel);
const status = (l: RmaLearner) => (recorded(l, "BOSY") && recorded(l, "EOSY") ? "Both Done" : recorded(l, "BOSY") ? "BOSY Done" : recorded(l, "EOSY") ? "EOSY Done" : "Not recorded");

export function LevelPill({ level }: { level: string }) {
  const c = rmaLevelStyle(level);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-medium whitespace-nowrap ${c.pill}`}>
      <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: c.dot }} />{level}
    </span>
  );
}

/** One line per learner: coded ID, name, scores and classification. Search and filters only narrow what is shown. */
export function RmaRecords({ rma, onEnter, onEdit }: { rma: ClassRma; onEnter: () => void; onEdit: (l: RmaLearner) => void }) {
  const view = rma.view!;
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [bosy, setBosy] = useState("");
  const [page, setPage] = useState(1);
  const levels = view.summary[rma.period].levels;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return view.students.filter((l) =>
      (!q || l.name.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)) &&
      (!level || (level === "none" ? !l[rma.period]?.proficiencyLevel : l[rma.period]?.proficiencyLevel?.toLowerCase() === level.toLowerCase())) &&
      (!bosy || recorded(l, "BOSY") === (bosy === "yes")));
  }, [view, query, level, bosy, rma.period]);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const now = Math.min(page, pages);
  const shown = rows.slice((now - 1) * PER_PAGE, now * PER_PAGE);
  const items = { BOSY: view.summary.BOSY.commonTotalItems, EOSY: view.summary.EOSY.commonTotalItems };
  const score = (l: RmaLearner, p: "BOSY" | "EOSY") => `${l[p]?.score ?? "--"} / ${l[p]?.totalItems ?? items[p] ?? "--"}`;
  const select = `${selectField} w-auto! font-medium text-tuklas-topbar`;
  const head = `${th} max-[1599px]:whitespace-normal max-[1599px]:px-2.5`;
  const cell = `${td} max-[1599px]:px-2.5`;

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search learners by name or ID..." aria-label="Search learners by name or ID" className={`${field} pl-9`} />
        </div>
        <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }} aria-label="Show classification" className={`${select} max-sm:flex-1`}>
          <option value="">Classification: All</option>
          {levels.map((l) => <option key={l.level} value={l.level}>{l.level}</option>)}
          <option value="none">Not recorded</option>
        </select>
        <select value={bosy} onChange={(e) => { setBosy(e.target.value); setPage(1); }} aria-label="Show BOSY status" className={`${select} max-sm:flex-1`}>
          <option value="">BOSY Status: All</option>
          <option value="yes">BOSY: Done</option>
          <option value="no">BOSY: Not recorded</option>
        </select>
        <button type="button" onClick={onEnter} disabled={rma.readOnly} data-testid="rma-enter" className={`${btnOutline} max-sm:w-full`}><Plus className="w-4 h-4" />Enter Learner Score</button>
      </div>

      <div className={`${tableWrap} mt-4`}>
        <table className="w-full min-w-[840px]" data-testid="rma-records">
          <thead>
            <tr>
              <th className={head}>Coded ID</th>
              <th className={head}>Learner Name</th>
              <th className={head}>BOSY Score{items.BOSY ? ` (${items.BOSY})` : ""}</th>
              <th className={head}>Classification ({rma.period})</th>
              <th className={head}>Weak Areas / Notes</th>
              <th className={head}>EOSY Score{items.EOSY ? ` (${items.EOSY})` : ""}</th>
              <th className={head}>Status</th>
              <th className={head}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => {
              const e = l[rma.period];
              return (
                <tr key={l.id} className={tr}>
                  <td className={`${cell} whitespace-nowrap text-[13px]`}>{l.code}</td>
                  <td className={`${cell} font-medium text-slate-900 min-w-[118px]`}>{l.name}</td>
                  <td className={`${cell} whitespace-nowrap`}>{score(l, "BOSY")}</td>
                  <td className={cell}>{e?.proficiencyLevel ? <LevelPill level={e.proficiencyLevel} /> : <span className="text-slate-500">Not recorded</span>}</td>
                  <td className={`${cell} max-w-[210px]`}>{e?.notes ? <span className="line-clamp-2" title={e.notes}>{e.notes}</span> : <span className="text-slate-500">None written</span>}</td>
                  <td className={`${cell} whitespace-nowrap`}>{score(l, "EOSY")}</td>
                  <td className={`${cell} whitespace-nowrap`}>{status(l)}</td>
                  <td className={cell}><button type="button" onClick={() => onEdit(l)} disabled={rma.readOnly} aria-label={`Edit the RMA results of ${l.name}`} className={btnLink}>Edit<Pencil className="w-4 h-4" /></button></td>
                </tr>
              );
            })}
            {shown.length === 0 && <tr><td colSpan={8} className="px-3 py-8 text-center text-sm text-slate-600">No learner matches this search.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>{rows.length === 0 ? "Showing 0 learners" : `Showing ${(now - 1) * PER_PAGE + 1}–${Math.min(now * PER_PAGE, rows.length)} of ${rows.length} learners`}</span>
        <span className="flex items-center gap-1.5">
          <button type="button" onClick={() => setPage(now - 1)} disabled={now <= 1} className="min-h-[34px] px-2.5 rounded-lg font-semibold text-tuklas-primary hover:bg-[#EAF0FD] disabled:text-slate-400 disabled:hover:bg-transparent">Previous</button>
          Page {now} of {pages}
          <button type="button" onClick={() => setPage(now + 1)} disabled={now >= pages} className="min-h-[34px] px-2.5 rounded-lg font-semibold text-tuklas-primary hover:bg-[#EAF0FD] disabled:text-slate-400 disabled:hover:bg-transparent">Next</button>
        </span>
      </div>
    </>
  );
}
