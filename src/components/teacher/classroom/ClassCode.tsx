import React from "react";
import { Archive, ArchiveRestore, Copy, RefreshCw, UserPlus } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, fieldLabel, textarea } from "@/components/ui/styles";

const STATUS_TEXT: Record<string, string> = {
  ADDED: "Added",
  ALREADY_ENROLLED: "Already in class",
  NO_STUDENT_ACCOUNT: "No student account with this email",
  INVALID_EMAIL: "Not a valid email",
  CLASS_FULL: "Class is full",
};

/** The code that learners type to join, and what the teacher can do with it. */
export function ClassCodePanel({ code, active, archived, copied, onCopy, onNew, onToggle, onArchive }: { code: string | null; active: boolean; archived: boolean; copied: boolean; onCopy: () => void; onNew: () => void; onToggle: () => void; onArchive: () => void }) {
  return (
    <Panel title="Class code" testId="class-manage">
      <p className="-mt-1 text-sm text-slate-600 leading-relaxed">Learners type this code on their dashboard to join. Turn it off when your roster is complete.</p>
      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3">
        <span className={`font-mono text-2xl font-bold tracking-[0.18em] ${active ? "text-tuklas-topbar" : "text-slate-400 line-through"}`}>{code || "------"}</span>
        <button type="button" onClick={onCopy} className={btnOutline}><Copy className="w-4 h-4" />{copied ? "Copied" : "Copy"}</button>
      </div>
      {!active && <p className="mt-2.5 text-sm font-medium text-[#92400E]">The class code is off. Nobody can join with it.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onNew} className={btnOutline}><RefreshCw className="w-4 h-4" />New code</button>
        <button type="button" onClick={onToggle} className={btnOutline}>{active ? "Turn code off" : "Turn code on"}</button>
        <button type="button" onClick={onArchive} className={btnOutline}>{archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}{archived ? "Restore class" : "Archive class"}</button>
      </div>
    </Panel>
  );
}

export function AddLearnersPanel({ value, onChange, onSubmit, results }: { value: string; onChange: (v: string) => void; onSubmit: (e: React.FormEvent) => void; results: Array<{ email: string; status: string }> }) {
  return (
    <Panel title="Add learners">
      <form onSubmit={onSubmit} data-testid="add-students-form" className="-mt-1">
        <label htmlFor="student-emails" className={`${fieldLabel} leading-relaxed`}>Add students by email <span className="font-normal text-slate-600">(one per line, or separated by commas)</span></label>
        <textarea id="student-emails" rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder="juan@school.edu" className={textarea} />
        <button type="submit" className={`${btnPrimary} mt-2.5`}><UserPlus className="w-4 h-4" />Add to class</button>
      </form>
      {results.length > 0 && (
        <ul data-testid="roster-results" className="mt-3.5 pt-3 border-t border-[#E8EEFB] space-y-1 text-sm">
          {results.map((r) => <li key={r.email} className={`break-words ${r.status === "ADDED" ? "text-[#15803D] font-medium" : "text-slate-700"}`}>{r.email}: {STATUS_TEXT[r.status] || r.status}</li>)}
        </ul>
      )}
    </Panel>
  );
}
