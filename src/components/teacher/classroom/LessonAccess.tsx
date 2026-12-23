import React, { useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { btnOutline, fieldLabel, noteError, selectField } from "@/components/ui/styles";
import { AccessLesson, LessonAccess } from "@/lib/teacher/use-lesson-access";

const pill = "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[13px] font-medium whitespace-nowrap";
const small = "min-h-[34px]! px-3! text-[13px]!";

function OpenForAll() {
  return <span className={`${pill} bg-[#D9F7E4] text-[#14713A]`}><LockOpen aria-hidden="true" className="w-3.5 h-3.5" />Open for All</span>;
}
function Locked() {
  return <span className={`${pill} bg-[#E8ECF4] text-slate-700`}><Lock aria-hidden="true" className="w-3.5 h-3.5" />Locked</span>;
}
/** The switch of a lesson that was opened early; pressing it puts the lesson back in order. */
function OpenedSwitch({ position, disabled, onClose, note }: { position: number; disabled: boolean; onClose: () => void; note?: string }) {
  return (
    <button type="button" aria-pressed="true" disabled={disabled} onClick={onClose} aria-label={`Close lesson ${position}`} title="Press to close it again" className="inline-flex items-center gap-2.5 min-h-[34px] text-left disabled:opacity-60">
      <span aria-hidden="true" className="relative w-[38px] h-[22px] rounded-full bg-tuklas-primary shrink-0"><span className="absolute top-[3px] left-[19px] w-4 h-4 rounded-full bg-white" /></span>
      <span className="leading-tight"><span className="block text-sm font-medium text-tuklas-topbar whitespace-nowrap">Opened Early</span>{note && <span className="block text-xs text-slate-600">{note}</span>}</span>
    </button>
  );
}

/** The course titles start with "Week 1, Day 2:"; beside a lesson number that is left out to make room for the topic. */
const topic = (title: string) => title.replace(/^Week \d+,? Day \d+:\s*/i, "");

/** Three lessons worth seeing first: the ones opened last, and the next one that is still locked for the class. */
function nearby(lessons: AccessLesson[]): AccessLesson[] {
  const opened = lessons.filter((l) => l.openForClass && l.position > 1).slice(-2);
  const from = opened.length ? opened[opened.length - 1].position : 1;
  const picked = new Set(opened.map((l) => l.position));
  if (!opened.length) picked.add(1);
  for (const l of lessons) if (picked.size < 3 && l.position > from && !l.openForClass) picked.add(l.position);
  for (const l of lessons) if (picked.size < 3) picked.add(l.position);
  return lessons.filter((l) => picked.has(l.position));
}

/** Short version beside the RMA results. The full list has its own tab. */
export function QuickLessonAccess({ access, onShowAll, readOnly }: { access: LessonAccess; onShowAll: () => void; readOnly: boolean }) {
  const { lessons, error, busy, send } = access;
  return (
    <Panel title="Early Lesson Access (Overrides)" headingLevel={3} testId="quick-lesson-access">
      <p className="-mt-2 text-sm text-slate-600 leading-relaxed">Open lessons early for this class or specific learners:</p>
      {error && <p role="alert" className={`${noteError} mt-3`}>{error}</p>}
      {!lessons ? <p className="mt-3 text-sm text-slate-600">Loading lessons...</p> : lessons.length === 0 ? <p className="mt-3 text-sm text-slate-600">No published lessons yet.</p> : (
        <ul className="mt-1.5 divide-y divide-[#E8EEFB]">
          {nearby(lessons).map((l) => (
            <li key={l.lessonId} className="py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <span className="text-[15px] font-medium text-tuklas-topbar leading-snug min-w-[150px] flex-1 line-clamp-2" title={l.title}>Lesson {l.position}: {topic(l.title)}</span>
              {l.position === 1 ? <OpenForAll /> : l.openForClass ? (
                <OpenedSwitch position={l.position} disabled={busy || readOnly} note="for the whole class" onClose={() => send({ lessonId: l.lessonId, open: false })} />
              ) : (
                <span className="flex items-center gap-2"><Locked /><button type="button" disabled={busy || readOnly} onClick={() => send({ lessonId: l.lessonId, open: true })} className={`${btnOutline} ${small}`}>Unlock Early</button></span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[13px] text-slate-600">A locked lesson opens by itself when a learner finishes the one before it.</p>
      <div className="mt-1"><PanelLink onClick={onShowAll}>{lessons ? `All ${lessons.length} lessons, or one learner` : "All lessons"}</PanelLink></div>
    </Panel>
  );
}

/** Every lesson, for the whole class or for one learner. */
export function LessonAccessPanel({ access, learners, readOnly }: { access: LessonAccess; learners: Array<{ id: string; name: string }>; readOnly: boolean }) {
  const { lessons, error, busy, send } = access;
  const [studentId, setStudentId] = useState("");
  const isOpen = (l: AccessLesson) => (studentId ? l.openForStudents.includes(studentId) : l.openForClass);
  const openCount = (lessons ?? []).filter(isOpen).length;
  const off = busy || readOnly;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.34fr)] items-start">
      <Panel title="Who can start early">
        <p className="text-sm text-slate-600 leading-relaxed">Learners take the lessons in order and cannot start one until the one before it is finished. Open a lesson here to let your class, or one learner, start it early, for example to catch up or move ahead. This does not change anyone's progress.</p>
        <label htmlFor="lesson-access-scope" className={`${fieldLabel} mt-4`}>Open for</label>
        <select id="lesson-access-scope" value={studentId} onChange={(e) => setStudentId(e.target.value)} className={selectField}>
          <option value="">The whole class</option>
          {learners.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        {lessons && <p className="mt-3 text-sm text-tuklas-topbar"><b>{openCount}</b> of {lessons.length} lessons {openCount === 1 ? "is" : "are"} opened early for {studentId ? learners.find((s) => s.id === studentId)?.name : "the whole class"}.</p>}
      </Panel>

      <Panel title="Lesson access" testId="lesson-access">
        {error && <p role="alert" className={`${noteError} mb-3`}>{error}</p>}
        {readOnly && <p className="mb-3 text-sm text-[#92400E]">This class is archived. Restore it to change lesson access.</p>}
        {!lessons ? <p className="text-sm text-slate-600">Loading lessons...</p> : lessons.length === 0 ? <p className="text-sm text-slate-600">No published lessons yet.</p> : (
          <ul className="divide-y divide-[#E8EEFB]">
            {lessons.map((l) => (
              <li key={l.lessonId} data-testid={`access-${l.position}`} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-x-4 gap-y-2">
                <span className="flex items-start gap-3 min-w-0">
                  <span aria-hidden="true" className="w-8 h-8 shrink-0 rounded-lg bg-[#E7EEFD] text-tuklas-primary text-sm font-bold flex items-center justify-center">{l.position}</span>
                  <span className="min-w-0 pt-1 text-[15px] text-slate-900 leading-snug">{l.title}
                    {!studentId && l.openForStudents.length > 0 && <span className="block text-[13px] text-slate-600">Also open for {l.openForStudents.length} learner{l.openForStudents.length === 1 ? "" : "s"}</span>}
                    {studentId && l.openForClass && <span className="block text-[13px] text-slate-600">Open for the whole class</span>}
                  </span>
                </span>
                <span className="flex items-center gap-2 shrink-0 max-sm:pl-11">
                  {!studentId && l.position > 1 && (
                    <button type="button" disabled={off} onClick={() => send({ lessonId: l.lessonId, through: true })} aria-label={`Open everything up to lesson ${l.position}`} className="min-h-[34px] px-2 text-[13px] font-semibold text-tuklas-primary hover:underline disabled:opacity-50">Open up to here</button>
                  )}
                  {l.position === 1 && !isOpen(l) ? <OpenForAll /> : isOpen(l) ? (
                    <OpenedSwitch position={l.position} disabled={off} onClose={() => send({ lessonId: l.lessonId, studentId: studentId || undefined, open: false })} />
                  ) : (
                    <button type="button" aria-pressed="false" disabled={off} onClick={() => send({ lessonId: l.lessonId, studentId: studentId || undefined, open: true })} aria-label={`Open lesson ${l.position}`} className={`${btnOutline} ${small}`}>Unlock Early</button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
