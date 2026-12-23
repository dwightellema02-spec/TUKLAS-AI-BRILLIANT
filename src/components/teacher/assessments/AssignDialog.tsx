import React, { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteInfo, selectField } from "@/components/ui/styles";
import type { Assessments, TeacherAssessment } from "@/lib/teacher/use-assessments";

/** Gives a published assessment to one class, with an optional due date. */
export function AssignDialog({ data, start, classId, onClose }: { data: Assessments; start: TeacherAssessment | null; classId: string; onClose: () => void }) {
  const classes = data.classes ?? [];
  const published = (data.list ?? []).filter((a) => a.status === "PUBLISHED");
  const has = (a: TeacherAssessment | undefined, id: string) => !!a && (a.assignedClassIds ?? []).includes(id);
  /** The section on screen, unless it already has this assessment: then the first class that does not. */
  const freeClass = (a: TeacherAssessment | undefined) => (has(a, classId) || !classId ? classes.find((c) => !has(a, c.id))?.id : undefined) ?? classId ?? classes[0]?.id ?? "";
  const [assessmentId, setAssessmentId] = useState(() => start?.id ?? published.find((a) => !has(a, classId))?.id ?? published[0]?.id ?? "");
  const chosen = published.find((a) => a.id === assessmentId);
  const [toClass, setToClass] = useState(() => freeClass(chosen));
  const [due, setDue] = useState("");
  const [failed, setFailed] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFailed(false);
    if (await data.assign(assessmentId, toClass, due)) onClose(); else setFailed(true);
  };

  return (
    <Dialog title="Assign Assessment" text="Learners of the class see it under Assessments right after you assign it." onClose={onClose} testId="assign-panel">
      {published.length === 0 ? <p className="text-sm text-slate-700">You have no published assessment yet. Build one and publish it first.</p> : (
        <form onSubmit={submit} className="space-y-4">
          <div><label htmlFor="assign-what" className={fieldLabel}>Assessment</label><select id="assign-what" value={assessmentId} onChange={(e) => { setAssessmentId(e.target.value); setToClass(freeClass(published.find((a) => a.id === e.target.value))); }} className={selectField}>{published.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select></div>
          <div><label htmlFor="assign-class" className={fieldLabel}>Class</label><select id="assign-class" data-testid="assign-class" value={toClass} onChange={(e) => setToClass(e.target.value)} className={selectField}>{classes.length === 0 && <option value="">You have no classes</option>}{classes.map((c) => <option key={c.id} value={c.id}>{c.name}{has(chosen, c.id) ? " (already assigned)" : ""}</option>)}</select></div>
          <div><label htmlFor="assign-due" className={fieldLabel}>Due date (optional)</label><input id="assign-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={field} /></div>
          {has(chosen, toClass) && <p className={noteInfo}>This class already has this assessment. Choose another class or another assessment.</p>}
          {failed && data.notice && !data.notice.ok && <p role="alert" className={noteError}>{data.notice.text}</p>}
          <div className="flex flex-wrap justify-end gap-2.5 pt-1">
            <button type="button" onClick={onClose} className={btnOutline}>Cancel</button>
            <button type="submit" data-testid="confirm-assign" disabled={data.busy || !toClass || !assessmentId || has(chosen, toClass)} className={btnPrimary}>{data.busy ? "Assigning..." : "Assign"}</button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
