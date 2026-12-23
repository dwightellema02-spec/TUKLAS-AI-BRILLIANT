import React, { ReactNode, useState } from "react";
import { rmaLevelStyle } from "@/components/teacher/classroom/rma-style";
import { btnLink, btnOutline, btnPrimary } from "@/components/ui/styles";
import { ClassRma, RMA_PERIOD_NAME, RmaPeriod, rmaNumber } from "@/lib/teacher/use-class-rma";

const percent = (n: number) => `${Number(n.toFixed(1))}%`;
const tile = "rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3.5 min-w-0";

function Tile({ label, value, children }: { label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className={tile}>
      <p className="text-sm font-medium text-tuklas-topbar">{label}</p>
      <p className="mt-1.5 text-xl min-[1500px]:text-[23px] font-bold text-tuklas-topbar leading-tight">{value}</p>
      <div className="mt-1.5 text-sm text-slate-600 leading-snug">{children}</div>
    </div>
  );
}

/** How many learners are at each classification, highest first. The numbers are always written in the list below the bar. */
function ClassificationBar({ rma }: { rma: ClassRma }) {
  const { withClassification, levels } = rma.view!.summary[rma.period];
  const ordered = [...levels.filter((l) => l.known).reverse(), ...levels.filter((l) => !l.known)];
  return (
    <div className={`${tile} sm:col-span-2 xl:col-span-1`}>
      <p className="text-sm font-medium text-tuklas-topbar">RMA Classifications</p>
      {withClassification === 0 ? (
        <p className="mt-2 text-sm text-slate-600">No classification is recorded for {rma.period} yet.</p>
      ) : (
        <>
          <div aria-hidden="true" className="mt-2.5 h-6 flex gap-0.5 rounded-md overflow-hidden">
            {ordered.filter((l) => l.count > 0).map((l) => {
              const c = rmaLevelStyle(l.level);
              return (
                <div key={l.level} title={`${l.level}: ${l.count} (${percent(l.percent)})`} style={{ flexGrow: l.count, flexBasis: 0, backgroundColor: c.bar, color: c.ink }} className="flex items-center justify-center text-[13px] font-medium whitespace-nowrap overflow-hidden min-w-0">
                  {l.percent >= 13 ? `${l.count} (${percent(l.percent)})` : l.count}
                </div>
              );
            })}
          </div>
          <ul data-testid="rma-levels" className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-slate-700">
            {ordered.map((l) => (
              <li key={l.level} className="flex items-center gap-1.5 whitespace-nowrap">
                <span aria-hidden="true" className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: rmaLevelStyle(l.level).dot }} />
                {l.level}{!l.known && " (as recorded)"} {l.count} ({percent(l.percent)})
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** The class's RMA results for one period: mean score, Mean Percentage Score, weak competencies and classifications. */
export function RmaSummaryPanel({ rma, onSwitchPeriod }: { rma: ClassRma; onSwitchPeriod: (p: RmaPeriod) => void }) {
  const [topicsOpen, setTopicsOpen] = useState(false);
  const view = rma.view!;
  const s = view.summary[rma.period];
  const change = view.summary.change;
  const marked = view.competencies.filter((c) => rma.focus.includes(c.id));
  const focusChanged = [...rma.focus].sort().join() !== [...view.focus[rma.period]].sort().join();

  return (
    <section aria-labelledby="rma-summary-title" className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 id="rma-summary-title" className="text-[17px] sm:text-lg font-bold text-tuklas-topbar leading-snug">DepEd Rapid Mathematics Assessment (RMA) • Phase 52 Summary</h2>
          <p className="mt-0.5 text-sm text-slate-600">{RMA_PERIOD_NAME[rma.period]} • {s.recorded} of {s.enrolled} learners recorded</p>
        </div>
        <div role="tablist" aria-label="RMA period" className="flex p-1 rounded-lg bg-[#EAF0FD]">
          {(["BOSY", "EOSY"] as RmaPeriod[]).map((p) => (
            <button key={p} type="button" role="tab" aria-selected={rma.period === p} title={RMA_PERIOD_NAME[p]} data-testid={`rma-period-${p}`} onClick={() => onSwitchPeriod(p)}
              className={`h-9 px-5 rounded-md text-sm font-semibold ${rma.period === p ? "bg-white text-tuklas-primary shadow-sm" : "text-slate-600 hover:text-tuklas-primary"}`}>{p}</button>
          ))}
        </div>
      </div>

      <div data-testid={`rma-summary-${rma.period}`} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,2.25fr)]">
        <Tile label="Mean Score" value={<><span data-testid="rma-mean">{rmaNumber(s.meanScore)}</span>{s.commonTotalItems ? ` / ${s.commonTotalItems}` : ""}</>}>
          {s.withScore === 0 ? "No score is recorded yet" : s.commonTotalItems ? `Out of ${s.commonTotalItems} items` : "The number of items differs"}
        </Tile>
        {s.mps === null && s.meanPercent !== null ? (
          <Tile label="Average Percentage" value={rmaNumber(s.meanPercent, "%")}>The number of items differs, so there is no MPS</Tile>
        ) : (
          <Tile label="Mean Percentage Score (MPS)" value={<span data-testid="rma-mps">{rmaNumber(s.mps, "%")}</span>}>{s.mps === null ? "Needs scores and the number of items" : "Mean score ÷ items × 100"}</Tile>
        )}
        <Tile label="Weak Competencies Identified" value={marked.length === 0 ? "None marked" : <>{marked.length} <span className="hidden min-[1560px]:inline">Priority </span>{marked.length === 1 ? "Competency" : "Competencies"}</>}>
          {marked.length > 0 && <p className="truncate" title={marked.map((c) => c.code).join(", ")}>{marked.map((c) => c.code).join(", ")}</p>}
          <button type="button" onClick={() => setTopicsOpen((v) => !v)} aria-expanded={topicsOpen} data-testid="rma-topics-toggle" className={`${btnLink} min-h-[28px] text-left`}>{topicsOpen ? "Hide list" : "Edit list"} ({rma.focus.length} marked)</button>
        </Tile>
        <ClassificationBar rma={rma} />
      </div>

      {topicsOpen && (
        <div data-testid="rma-topics" className="mt-4 rounded-xl border border-[#D9E2F5] p-4">
          <p className="text-sm text-slate-600">Mark the competencies that your class's {rma.period} RMA results (for example the school's item analysis) showed as weak. They become the learners' suggested starting topics.</p>
          <div className="mt-3 grid gap-x-6 gap-y-1 lg:grid-cols-2 max-h-80 overflow-y-auto">
            {view.competencies.map((c) => (
              <label key={c.id} className="flex items-start gap-2.5 py-1.5 text-sm text-slate-700 leading-snug">
                <input type="checkbox" checked={rma.focus.includes(c.id)} disabled={rma.readOnly} onChange={(e) => rma.setFocus((f) => (e.target.checked ? [...f, c.id] : f.filter((x) => x !== c.id)))} aria-label={`Mark ${c.code} as weak`} className="mt-0.5 w-4 h-4 shrink-0 accent-tuklas-primary" />
                <span><b className="text-tuklas-topbar">{c.code}</b> {c.statement}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={async () => { if (await rma.saveFocus()) setTopicsOpen(false); }} disabled={rma.busy || rma.readOnly || !focusChanged} className={btnPrimary}>Save the list</button>
            <button type="button" onClick={() => { rma.setFocus(view.focus[rma.period]); setTopicsOpen(false); }} className={btnOutline}>Cancel</button>
          </div>
        </div>
      )}

      {change.matched > 0 && (
        <p data-testid="rma-change" className="mt-3.5 text-sm text-slate-600">
          BOSY to EOSY, same {change.matched} learner{change.matched === 1 ? "" : "s"}: mean {rmaNumber(change.meanBosy)} → {rmaNumber(change.meanEosy)} ({change.meanChange !== null && change.meanChange >= 0 ? "+" : ""}{rmaNumber(change.meanChange)}){!change.sameTotalItems && " (the number of items differs, so compare with care)"}
          {change.classifiedBoth > 0 && <> • classification up {change.movedUp}, same {change.stayed}, down {change.movedDown}</>}. This only describes the results; it is not a test of significance.
        </p>
      )}
    </section>
  );
}
