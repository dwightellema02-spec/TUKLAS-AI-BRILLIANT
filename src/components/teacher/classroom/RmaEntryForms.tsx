import React, { useState } from "react";
import { Save } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, selectField, tableWrap, td, textarea, th, tr } from "@/components/ui/styles";
import { ClassRma, EMPTY_DRAFT, RMA_OTHER, RMA_PERIOD_NAME, RmaDraft, RmaLearner, RmaPeriod, toDraft } from "@/lib/teacher/use-class-rma";

const digits = (v: string) => v.replace(/[^\d]/g, "");

/** Choose the classification, or type it as written when the record uses another label. */
function LevelInput({ d, set, levels, label, disabled }: { d: RmaDraft; set: (patch: Partial<RmaDraft>) => void; levels: string[]; label: string; disabled?: boolean }) {
  return (
    <>
      <select aria-label={label} value={d.level} onChange={(e) => set({ level: e.target.value })} disabled={disabled} className={selectField}>
        <option value="">Not recorded</option>
        {levels.map((l) => <option key={l} value={l}>{l}</option>)}
        <option value={RMA_OTHER}>Other (type it as written)</option>
      </select>
      {d.level === RMA_OTHER && <input aria-label={`${label}, as written`} placeholder="As written on the record" value={d.otherLevel} onChange={(e) => set({ otherLevel: e.target.value })} disabled={disabled} className={`${field} mt-1.5`} />}
    </>
  );
}

/** Type the results of the whole class for one period, straight from the school's record. */
export function RmaEntrySheet({ rma, onClose }: { rma: ClassRma; onClose: () => void }) {
  const view = rma.view!;
  const save = async () => { if (await rma.save()) onClose(); };
  return (
    <div data-testid="rma-table">
      <p className="text-sm text-slate-600 max-w-3xl">Copy each learner's {RMA_PERIOD_NAME[rma.period]} score and classification exactly as written on the school's official RMA record. Leave a learner blank if there is no record.</p>
      <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <label htmlFor="rma-class-items" className="text-sm font-semibold text-tuklas-topbar">Number of items in this RMA</label>
        <input id="rma-class-items" inputMode="numeric" value={rma.classItems} onChange={(e) => rma.setClassItems(digits(e.target.value))} placeholder="e.g. 40" disabled={rma.readOnly} className={`${field} w-24!`} />
        <span className="text-sm text-slate-600">Used for every learner whose own number is left blank.</span>
      </div>
      <div className={`${tableWrap} mt-4`}>
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th className={th}>Learner</th>
              <th className={th}>{rma.period} Score</th>
              <th className={th}>Items</th>
              <th className={th}>Classification (as recorded)</th>
              <th className={th}>Weak Areas / Notes</th>
            </tr>
          </thead>
          <tbody>
            {view.students.map((s) => {
              const d = rma.drafts[s.id] ?? EMPTY_DRAFT;
              const set = (patch: Partial<RmaDraft>) => rma.setDraft(s.id, patch);
              return (
                <tr key={s.id} data-testid={`rma-row-${s.id}`} className={tr}>
                  <td className={td}><span className="block font-medium text-slate-900">{s.name}</span><span className="block text-[13px] text-slate-500 whitespace-nowrap">{s.code}</span></td>
                  <td className={td}><input aria-label={`Score of ${s.name}`} inputMode="numeric" value={d.score} onChange={(e) => set({ score: digits(e.target.value) })} disabled={rma.readOnly} className={`${field} w-20!`} /></td>
                  <td className={td}><input aria-label={`Number of items for ${s.name}`} inputMode="numeric" value={d.totalItems} placeholder={rma.classItems || "—"} onChange={(e) => set({ totalItems: digits(e.target.value) })} disabled={rma.readOnly} className={`${field} w-20!`} /></td>
                  <td className={`${td} min-w-[200px]`}><LevelInput d={d} set={set} levels={view.knownLevels} label={`Classification of ${s.name}`} disabled={rma.readOnly} /></td>
                  <td className={`${td} min-w-[200px]`}><input aria-label={`Notes for ${s.name}`} value={d.notes} maxLength={300} placeholder="e.g. Integers, Fractions" onChange={(e) => set({ notes: e.target.value })} disabled={rma.readOnly} className={field} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="sticky bottom-0 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 mt-3 px-4 sm:px-5 py-3.5 flex flex-wrap items-center gap-2.5 bg-white border-t border-[#E8EEFB] rounded-b-2xl">
        <button type="button" onClick={save} disabled={rma.busy || rma.readOnly} data-testid="rma-save" className={btnPrimary}><Save className="w-4 h-4" />{rma.busy ? "Saving..." : `Save ${rma.period} results`}</button>
        <button type="button" onClick={() => { rma.resetDrafts(); onClose(); }} disabled={rma.busy} className={btnOutline}>Cancel</button>
        {rma.changed && <span className="text-sm text-[#92400E]">You have changes that are not saved yet.</span>}
      </div>
    </div>
  );
}

/** Both periods of one learner in a window. */
export function RmaLearnerDialog({ rma, learner, onClose }: { rma: ClassRma; learner: RmaLearner; onClose: () => void }) {
  const view = rma.view!;
  const [drafts, setDrafts] = useState<Record<RmaPeriod, RmaDraft>>({ BOSY: toDraft(learner.BOSY, view.knownLevels), EOSY: toDraft(learner.EOSY, view.knownLevels) });
  const save = async (e: React.FormEvent) => { e.preventDefault(); if (await rma.saveLearner(learner.id, drafts)) onClose(); };
  return (
    <Dialog
      wide
      title={`RMA results of ${learner.name}`}
      text={<>{learner.code} • Copy the score and classification exactly as written on the school's official record. Clear every box of a period to remove its record.</>}
      onClose={onClose}
      footer={<>
        <button type="button" onClick={onClose} className={btnOutline}>Cancel</button>
        <button type="submit" form="rma-learner-form" disabled={rma.busy} className={btnPrimary}><Save className="w-4 h-4" />{rma.busy ? "Saving..." : "Save results"}</button>
      </>}
    >
      <form id="rma-learner-form" onSubmit={save} className="grid gap-5 md:grid-cols-2">
        {(["BOSY", "EOSY"] as RmaPeriod[]).map((p) => {
          const d = drafts[p];
          const set = (patch: Partial<RmaDraft>) => setDrafts((x) => ({ ...x, [p]: { ...x[p], ...patch } }));
          return (
            <fieldset key={p} className="rounded-xl border border-[#D9E2F5] px-4 pb-4 pt-1 space-y-3.5 min-w-0">
              <legend className="px-1.5 text-sm font-bold text-tuklas-primary">{RMA_PERIOD_NAME[p]}</legend>
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor={`rma-${p}-score`} className={fieldLabel}>Score</label><input id={`rma-${p}-score`} inputMode="numeric" value={d.score} onChange={(e) => set({ score: digits(e.target.value) })} className={field} /></div>
                <div><label htmlFor={`rma-${p}-items`} className={fieldLabel}>Number of items</label><input id={`rma-${p}-items`} inputMode="numeric" value={d.totalItems} placeholder={view.summary[p].commonTotalItems?.toString() ?? "e.g. 40"} onChange={(e) => set({ totalItems: digits(e.target.value) })} className={field} /></div>
              </div>
              <div><p className={fieldLabel}>Classification (as recorded)</p><LevelInput d={d} set={set} levels={view.knownLevels} label={`${p} classification`} /></div>
              <div><label htmlFor={`rma-${p}-notes`} className={fieldLabel}>Weak areas / notes</label><textarea id={`rma-${p}-notes`} rows={2} maxLength={300} value={d.notes} placeholder="e.g. Operations on integers, number line" onChange={(e) => set({ notes: e.target.value })} className={textarea} /></div>
            </fieldset>
          );
        })}
      </form>
      {rma.error && <p role="alert" className={`${noteError} mt-4`}>{rma.error}</p>}
    </Dialog>
  );
}
