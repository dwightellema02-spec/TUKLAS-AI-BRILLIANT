import React from "react";
import { BookOpen, CalendarDays, Plus, Target } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, selectField, textarea } from "@/components/ui/styles";

export interface ClassAssignment { id: string; title: string; description: string | null; lessonId: string | null; practiceSetId: string | null; dueDate: string | null; status: string }
interface Titled { id: string; title: string }

const dateText = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** What the class was given to do, and the button that gives it something new. */
export function AssignmentsPanel({ assignments, lessons, practiceSets, onCreate, readOnly }: { assignments: ClassAssignment[]; lessons: Titled[]; practiceSets: Titled[]; onCreate: () => void; readOnly: boolean }) {
  const titleOf = (list: Titled[], id: string | null) => (id ? list.find((x) => x.id === id)?.title : undefined);
  return (
    <Panel
      title={<>Class Assignments <span className="font-medium text-slate-500">({assignments.length})</span></>}
      action={<button type="button" onClick={onCreate} disabled={readOnly} className={btnPrimary}><Plus className="w-4 h-4" />Create Assignment</button>}
    >
      <p className="-mt-1 text-sm text-slate-600">Learners see an assignment on their dashboard and in My Classes, with its due date.</p>
      {assignments.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#C9D3EA] px-4 py-8 text-center text-sm text-slate-600">No assignments created for this class yet.</p>
      ) : (
        <ul className="mt-4 grid gap-3.5 lg:grid-cols-2">
          {assignments.map((a) => {
            const past = !!a.dueDate && new Date(a.dueDate).getTime() < Date.now();
            const what = a.lessonId ? { icon: BookOpen, kind: "Lesson", name: titleOf(lessons, a.lessonId) } : a.practiceSetId ? { icon: Target, kind: "Practice set", name: titleOf(practiceSets, a.practiceSetId)?.replace(/^Practice:\s*/i, "") } : null;
            const Icon = what?.icon ?? BookOpen;
            return (
              <li key={a.id} className="flex gap-3.5 rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4">
                <span aria-hidden="true" className="w-11 h-11 shrink-0 rounded-xl bg-[#DDE9FE] text-tuklas-primary flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <span className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{a.title}</span>
                    <span className={`shrink-0 h-6 px-2.5 inline-flex items-center rounded-full text-xs font-semibold ${past ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#DCFCE7] text-[#15803D]"}`}>{past ? "Past due" : a.status === "PUBLISHED" ? "Assigned" : a.status}</span>
                  </span>
                  {what && <span className="block mt-1 text-sm text-slate-700">{what.kind}{what.name ? `: ${what.name}` : ""}</span>}
                  {a.description && <span className="block mt-1 text-sm text-slate-600">{a.description}</span>}
                  <span className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600"><CalendarDays aria-hidden="true" className="w-4 h-4" />{a.dueDate ? `Due ${dateText(a.dueDate)}` : "No due date"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export interface AssignmentFormProps {
  title: string; setTitle: (v: string) => void;
  description: string; setDescription: (v: string) => void;
  lessonId: string; setLessonId: (v: string) => void;
  practiceSetId: string; setPracticeSetId: (v: string) => void;
  due: string; setDue: (v: string) => void;
  lessons: Titled[]; practiceSets: Titled[];
  error: string | null; busy: boolean;
  onSubmit: (e: React.FormEvent) => void; onClose: () => void;
}

export function AssignmentDialog(f: AssignmentFormProps) {
  return (
    <Dialog
      title="Create Class Assignment"
      text="Choose a lesson, a practice set, or both. Everyone in the class receives it."
      onClose={f.onClose}
      footer={<>
        <button type="button" onClick={f.onClose} className={btnOutline}>Cancel</button>
        <button type="submit" form="assignment-form" disabled={f.busy} className={btnPrimary}>{f.busy ? "Publishing..." : "Publish Assignment"}</button>
      </>}
    >
      <form id="assignment-form" onSubmit={f.onSubmit} className="space-y-4">
        <div>
          <label htmlFor="assignment-title" className={fieldLabel}>Assignment Title</label>
          <input id="assignment-title" type="text" required value={f.title} onChange={(e) => f.setTitle(e.target.value)} placeholder="e.g. Adding integers practice" className={field} />
        </div>
        <div>
          <label htmlFor="assignment-desc" className={fieldLabel}>Instructions / Description</label>
          <textarea id="assignment-desc" rows={3} value={f.description} onChange={(e) => f.setDescription(e.target.value)} placeholder="What learners should do" className={textarea} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="assignment-lesson" className={fieldLabel}>Lesson</label>
            <select id="assignment-lesson" value={f.lessonId} onChange={(e) => f.setLessonId(e.target.value)} className={selectField}>
              <option value="">No lesson</option>
              {f.lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="assignment-practice" className={fieldLabel}>Practice set</label>
            <select id="assignment-practice" value={f.practiceSetId} onChange={(e) => f.setPracticeSetId(e.target.value)} className={selectField}>
              <option value="">No practice set</option>
              {f.practiceSets.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
        </div>
        <div className="sm:w-1/2 sm:pr-2">
          <label htmlFor="assignment-due" className={fieldLabel}>Due date</label>
          <input id="assignment-due" type="date" value={f.due} onChange={(e) => f.setDue(e.target.value)} className={field} />
        </div>
        {f.error && <p role="alert" className={noteError}>{f.error}</p>}
      </form>
    </Dialog>
  );
}
