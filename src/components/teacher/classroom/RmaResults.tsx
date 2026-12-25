import React, { useState } from "react";
import { Download, Lock } from "lucide-react";
import { QuickLessonAccess } from "@/components/teacher/classroom/LessonAccess";
import { RmaEntrySheet, RmaLearnerDialog } from "@/components/teacher/classroom/RmaEntryForms";
import { RmaRecords } from "@/components/teacher/classroom/RmaRecords";
import { RmaSummaryPanel } from "@/components/teacher/classroom/RmaSummaryPanel";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, noteError, noteOk, noteWarn } from "@/components/ui/styles";
import { ClassRma, RmaLearner, RmaPeriod } from "@/lib/teacher/use-class-rma";
import { LessonAccess } from "@/lib/teacher/use-lesson-access";

const heading = "text-lg sm:text-[19px] font-semibold text-tuklas-topbar";

/** The RMA tab of a class: summary, the learners' records with their forms, and the two class shortcuts on the right. */
export function RmaResults({ rma, access, onShowLessons }: { rma: ClassRma; access: LessonAccess; onShowLessons: () => void }) {
  const [entering, setEntering] = useState(false);
  const [editing, setEditing] = useState<RmaLearner | null>(null);
  const { view } = rma;

  const switchPeriod = (p: RmaPeriod) => {
    if (p === rma.period) return;
    if (entering && rma.changed && !window.confirm(`The ${rma.period} results you typed are not saved yet. Leave them?`)) return;
    rma.switchPeriod(p);
  };

  return (
    <div data-testid="rma-card" className="space-y-5 min-[1600px]:space-y-6">
      {rma.error && !editing && <p role="alert" className={noteError}>{rma.error}</p>}
      {rma.notice && <p role="status" data-testid="rma-notice" className={noteOk}>{rma.notice}</p>}
      {rma.readOnly && <p className={noteWarn}>This class is archived. Restore it to change its RMA results.</p>}

      {!view ? (!rma.error && <Panel><p role="status" className="text-sm text-slate-600">Loading RMA results...</p></Panel>) : <RmaSummaryPanel rma={rma} onSwitchPeriod={switchPeriod} />}

      <div className="grid gap-5 min-[1400px]:grid-cols-[minmax(0,2.34fr)_minmax(0,1fr)] items-start">
        <section aria-labelledby="rma-sheet-title" className="min-w-0">
          <h2 id="rma-sheet-title" className={heading}>RMA Phase 52 Data Recording Sheet (BOSY & EOSY)</h2>
          <Panel headingLevel={3} title={entering ? `Enter ${rma.period} Results` : "RMA Phase 52 Learner Records"} className="mt-3">
            {!view ? <p className="text-sm text-slate-600">Loading learners...</p> : view.students.length === 0 ? (
              <p className="text-sm text-slate-600">No learner is in this class yet. Share the class code or add learners in the Roster tab first.</p>
            ) : entering ? (
              <RmaEntrySheet rma={rma} onClose={() => setEntering(false)} />
            ) : (
              <>
                <RmaRecords rma={rma} onEnter={() => setEntering(true)} onEdit={(l) => { rma.setError(null); setEditing(l); }} />
                <p className="mt-3 pt-3 border-t border-[#E8EEFB] text-[13px] text-slate-600">Tuklas uses these results only to choose where each learner starts. Once a learner practises, their own work takes over. Learners never see their score or classification.</p>
              </>
            )}
          </Panel>
        </section>

        <section aria-labelledby="quick-class-title" className="min-w-0">
          <h2 id="quick-class-title" className={heading}>Quick Class Management</h2>
          <div className="mt-3 grid gap-5 md:max-[1399px]:grid-cols-2 items-start">
            <QuickLessonAccess access={access} onShowAll={onShowLessons} readOnly={rma.readOnly} />
            <Panel headingLevel={3} title="RMA Coded Export Info (RA 10173)">
              <div className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4">
                <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#DDE9FE] text-[#1E40AF] text-[13px] font-semibold"><Lock aria-hidden="true" className="w-3.5 h-3.5" />Coded IDs, no names</span>
                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">The recording sheet has coded learner IDs, scores and classifications. Names, emails and notes are left out. Keep the file private: inside Tuklas, a code still belongs to one learner.</p>
                <button type="button" onClick={rma.exportCsv} disabled={!view} className={`${btnOutline} w-full mt-3.5`}><Download className="w-4 h-4" />Download CSV (opens in Excel)</button>
              </div>
            </Panel>
          </div>
        </section>
      </div>

      {editing && <RmaLearnerDialog rma={rma} learner={editing} onClose={() => { rma.setError(null); setEditing(null); }} />}
    </div>
  );
}
