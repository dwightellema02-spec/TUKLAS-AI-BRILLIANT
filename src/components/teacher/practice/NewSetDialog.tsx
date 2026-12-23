import React, { useState } from "react";
import { PracticeSetStatus } from "@prisma/client";
import { useAuth } from "@/lib/auth/auth-context";
import { QuestionPicker } from "@/components/teacher/QuestionPicker";
import { Dialog } from "@/components/ui/Dialog";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteWarn, selectField, textarea } from "@/components/ui/styles";
import { groupSkillsByUnit } from "@/lib/curriculum/skill-label";
import type { SetChoices } from "@/lib/teacher/use-set-choices";

/** The window that makes a new practice set: what it is called, where it belongs, who can open it, and its questions. */
export function NewSetDialog({ choices, onClose, onCreated }: { choices: SetChoices | null; onClose: () => void; onCreated: (title: string) => void }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  // no lesson by default: a made-up demo lesson id does not exist in a real database
  const [lessonId, setLessonId] = useState("");
  const [skillId, setSkillId] = useState("");
  const [status, setStatus] = useState<PracticeSetStatus>("DRAFT");
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/practice-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, lessonId: lessonId || undefined, skillId: skillId || undefined, status, questionIds: picked }),
      });
      if (res.ok) return onCreated(title.trim());
      const json = await res.json().catch(() => ({}));
      setError(json.error || "The practice set could not be made.");
    } catch {
      setError("The practice set could not be made. Check the internet connection, then try again.");
    }
    setSaving(false);
  };

  return (
    <Dialog
      wide
      title="New Practice Set"
      text="Choose the questions now, or add them later from the list of practice sets."
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnOutline}>Cancel</button>
          <button type="submit" form="new-practice-set" disabled={saving || !title.trim()} className={btnPrimary}>{saving ? "Creating…" : "Create Practice Set"}</button>
        </>
      }
    >
      <form id="new-practice-set" onSubmit={handleCreate} className="space-y-4">
        {error && <p role="alert" className={noteError}>{error}</p>}
        <div><label htmlFor="set-title" className={fieldLabel}>Title</label><input id="set-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Integer Addition & Sign Rules Practice" className={field} /></div>
        <div><label htmlFor="set-desc" className={fieldLabel}>Description (optional)</label><textarea id="set-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What learners will practice" className={textarea} /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-lesson" className={fieldLabel}>Lesson (optional)</label>
            <select id="set-lesson" value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={selectField}>
              <option value="">No lesson</option>
              {/* a teacher can attach a set only to lessons they wrote (the server checks it); an administrator to any */}
              {(choices?.lessons ?? []).filter((l) => user?.role === "ADMIN" || l.authorId === user?.id).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="set-skill" className={fieldLabel}>Skill (optional)</label>
            <select id="set-skill" value={skillId} onChange={(e) => setSkillId(e.target.value)} className={selectField}>
              <option value="">No skill</option>
              {groupSkillsByUnit(choices?.skills ?? []).map((g) => <optgroup key={g.key} label={g.label}>{g.skills.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="set-status" className={fieldLabel}>Who can open it</label>
          <select id="set-status" value={status} onChange={(e) => setStatus(e.target.value as PracticeSetStatus)} aria-describedby="set-status-note" className={selectField}>
            <option value="DRAFT">Only teachers (Draft)</option>
            <option value="PUBLISHED">Learners (Published)</option>
          </select>
          <p id="set-status-note" className="mt-1.5 text-sm text-slate-600">This cannot be changed after the set is made. The questions can.</p>
        </div>
        <div>
          <p className={fieldLabel}>Questions ({picked.length} chosen)</p>
          {status === "PUBLISHED" && picked.length === 0 && <p className={`${noteWarn} mb-2.5`}>Learners will find an empty set until you add questions.</p>}
          {choices ? (
            <QuestionPicker questions={choices.questions} competencies={choices.competencies} isChosen={(id) => picked.includes(id)} onToggle={(q, on) => setPicked((p) => (on ? [...p, q.id] : p.filter((x) => x !== q.id)))} />
          ) : (
            <p className="text-sm text-slate-600">Loading questions…</p>
          )}
        </div>
      </form>
    </Dialog>
  );
}
