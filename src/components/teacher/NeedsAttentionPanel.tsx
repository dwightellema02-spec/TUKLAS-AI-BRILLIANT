import React, { useState } from "react";
import { ArrowRight, CircleCheck, HeartHandshake } from "lucide-react";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { Panel } from "@/components/ui/Panel";
import { btnLink } from "@/components/ui/styles";
import type { StudentSupportSignalDTO } from "@/lib/teacher/teacher-types";

export interface NeedsAttentionPanelProps {
  signals: StudentSupportSignalDTO[];
  onSelectStudent: (studentId: string) => void;
}

const INITIAL = 6;

export const SEVERITY: Record<string, { label: string; cls: string }> = {
  HIGH: { label: "High Priority", cls: "bg-[#FEE2E2] text-[#B91C1C]" },
  MEDIUM: { label: "Support Needed", cls: "bg-[#FEF3C7] text-[#92400E]" },
  LOW: { label: "Worth Checking", cls: "bg-[#E8ECF4] text-slate-700" },
};

/** Learners the evidence marks as needing help, the most urgent first, each with the numbers behind it. */
export function NeedsAttentionPanel({ signals, onSelectStudent }: NeedsAttentionPanelProps) {
  const [showAll, setShowAll] = useState(false);
  return (
    <Panel testId="needs-attention" icon={<HeartHandshake />} title="Learners Who May Need Support" action={signals.length > 0 ? <span className="inline-flex items-center h-7 px-3 rounded-full bg-[#DDE9FE] text-[#1E40AF] text-[13px] font-semibold">{signals.length} learner{signals.length === 1 ? "" : "s"}</span> : undefined}>
      {signals.length === 0 ? (
        <p className="flex items-start gap-3 rounded-xl border border-[#A6E0B8] bg-[#EFFBF3] px-4 py-3 text-sm text-[#166534]">
          <CircleCheck aria-hidden="true" className="w-5 h-5 shrink-0" />
          <span><b>Nobody is currently flagged.</b> There are no low practice or quiz results, repeated mistakes, tutor flags or long silences.</span>
        </p>
      ) : (
        <>
          <p className="text-sm text-slate-600 -mt-1">Each flag shows the evidence behind it. Use it to start a conversation, not to judge the learner.</p>
          <ul className="mt-2 divide-y divide-[#E8EEFB]">
            {(showAll ? signals : signals.slice(0, INITIAL)).map((s, i) => {
              const level = SEVERITY[s.severity] ?? SEVERITY.LOW;
              return (
                <li key={`${s.studentId}_${i}`} data-testid="attention-row" onClick={() => onSelectStudent(s.studentId)} className="py-4 last:pb-1 flex items-start gap-3.5 cursor-pointer group">
                  <span aria-hidden="true" className="w-10 h-10 rounded-full bg-[#DDE9FE] text-tuklas-primary text-sm font-bold flex items-center justify-center shrink-0">{initialsOf(s.studentName)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="text-[15px] font-semibold text-tuklas-topbar group-hover:text-tuklas-primary">{s.studentName}</span>
                      <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold ${level.cls}`}>{level.label}</span>
                      <span className="text-[13px] text-slate-600">{s.classroomName}</span>
                    </div>
                    <ul className="mt-1.5 list-disc pl-4 space-y-0.5 text-sm text-slate-700 leading-snug marker:text-slate-400">
                      {(s.evidence && s.evidence.length > 0 ? s.evidence : [s.details]).map((e, n) => <li key={n}>{e}</li>)}
                    </ul>
                    <p className="mt-2 rounded-lg bg-[#F1F5FE] px-3 py-2 text-sm text-[#1E3A8A] leading-snug"><b>Action:</b> {s.suggestedAction}</p>
                    <button type="button" onClick={(e) => { e.stopPropagation(); onSelectStudent(s.studentId); }} className={`${btnLink} mt-1 sm:hidden`}>View Learner<span className="sr-only">: {s.studentName}</span><ArrowRight className="w-4 h-4" /></button>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); onSelectStudent(s.studentId); }} className={`${btnLink} max-sm:hidden shrink-0`}>View Learner<span className="sr-only">: {s.studentName}</span><ArrowRight className="w-4 h-4" /></button>
                </li>
              );
            })}
          </ul>
          {signals.length > INITIAL && (
            <button type="button" data-testid="attention-toggle" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)} className="mt-3 py-1 text-sm font-semibold text-tuklas-accent-blue hover:underline">
              {showAll ? "Show fewer" : `Show all ${signals.length} students`}
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
