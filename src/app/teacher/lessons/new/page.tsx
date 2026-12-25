import React, { useState, useEffect } from "react";
import { BookOpen, FileUp, ListChecks } from "lucide-react";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { ObjectiveList } from "@/components/teacher/lessons/ObjectiveList";
import { SkillPicker } from "@/components/teacher/lessons/SkillPicker";
import { MathAuthorizationNotice, useMathAuthorization } from "@/components/teacher/MathAuthorizationNotice";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteOk, selectField, textarea } from "@/components/ui/styles";
import { sectionType } from "@/lib/lessons/section-types";

export interface TeacherNewLessonPageProps {
  onNavigate?: (path: string) => void;
}

export default function TeacherNewLessonPage({ onNavigate }: TeacherNewLessonPageProps) {
  const mathAuth = useMathAuthorization();
  const blockedByAuth = mathAuth.loaded && !mathAuth.canAuthorMathematics; // the server enforces this; the page only explains it
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(20);
  const [objectives, setObjectives] = useState<string[]>([
    "Define core mathematical terms and identify real-world representations.",
    "Solve guided problems with instant feedback.",
  ]);
  const [newObjective, setNewObjective] = useState("");
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Phase 45: import a draft from an uploaded document
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importUnitId, setImportUnitId] = useState("");
  const [importTitle, setImportTitle] = useState("");
  const [importAttach, setImportAttach] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<any | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    setImportResult(null);
    if (!importFile) { setImportError("Choose a Word, PDF or text file first."); return; }
    setImporting(true);
    try {
      const unit = importUnitId || selectedUnitId;
      const q = `?unitId=${encodeURIComponent(unit)}${importTitle.trim() ? `&title=${encodeURIComponent(importTitle.trim())}` : ""}${importAttach ? "&attach=true" : ""}`;
      const res = await fetch(`/api/teacher/lessons/import${q}`, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream", "x-file-name": encodeURIComponent(importFile.name) },
        body: await importFile.arrayBuffer(),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setImportError(json.error || "The document could not be imported.");
      else setImportResult(json.data);
    } catch (err: unknown) {
      setImportError(err instanceof Error ? err.message : "The upload failed. Please try again.");
    } finally {
      setImporting(false);
    }
  };

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  useEffect(() => {
    async function loadMeta() {
      try {
        const [cRes, sRes] = await Promise.all([
          fetch("/api/curriculum"),
          fetch("/api/skills"),
        ]);

        if (cRes.ok) {
          const cData = await cRes.json();
          setCurriculum(cData.data || []);
          const firstUnit = (cData.data?.[0]?.grades?.[0]?.terms ?? []).flatMap((t: any) => t.units ?? [])[0];
          if (firstUnit) setSelectedUnitId(firstUnit.id);
        }

        if (sRes.ok) {
          const sData = await sRes.json();
          setSkillsList(sData.data || []);
        }
      } catch (err) {
        console.error("Meta loading error:", err);
      } finally {
        setLoadingMeta(false);
      }
    }
    loadMeta();
  }, []);

  const handleAddObjective = () => {
    if (!newObjective.trim()) return;
    setObjectives([...objectives, newObjective.trim()]);
    setNewObjective("");
  };

  const handleRemoveObjective = (index: number) => {
    setObjectives(objectives.filter((_, i) => i !== index));
  };

  const toggleSkill = (skillId: string) => {
    if (selectedSkillIds.includes(skillId)) {
      setSelectedSkillIds(selectedSkillIds.filter((id) => id !== skillId));
    } else {
      setSelectedSkillIds([...selectedSkillIds, skillId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          unitId: selectedUnitId,
          learningObjectives: objectives,
          estimatedMinutes,
          skillIds: selectedSkillIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "The lesson could not be created.");
        setSaving(false);
        return;
      }

      // the lesson editor opens, where the sections are written
      handleNav(`/teacher/lessons/${data.data.id}/edit`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "The lesson could not be created.");
      setSaving(false);
    }
  };

  const units = (curriculum[0]?.grades?.[0]?.terms ?? []).flatMap((t: any) => (t.units ?? []).map((u: any) => ({ ...u, termName: t.name })));

  if (loadingMeta) return <PageState loading title="Opening the form…" />;

  return (
    <StaffPage>
      <MathAuthorizationNotice auth={mathAuth} />
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons", path: "/teacher/lessons" }, { label: "New Lesson" }]}
        onNavigate={handleNav}
        title="New Lesson"
        text="Fill in the form, or start from a Word or PDF file. The lesson stays a draft until you publish it."
      />

      <div className="mt-4 xl:mt-5 grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start">
        <form onSubmit={handleSubmit} className="space-y-4 xl:space-y-5 min-w-0">
          <Panel icon={<BookOpen />} title="Lesson Details">
            <div className="space-y-4">
              <div>
                <label htmlFor="lesson-title" className={fieldLabel}>Lesson title</label>
                <input id="lesson-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Multiplication of Integers: Sign Rules & Properties" className={field} />
              </div>
              <div>
                <label htmlFor="lesson-description" className={fieldLabel}>Description</label>
                <textarea id="lesson-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What learners will do in this lesson" className={textarea} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-4">
                <div>
                  <label htmlFor="lesson-unit" className={fieldLabel}>Unit</label>
                  <select id="lesson-unit" aria-label="Unit for the new lesson" value={selectedUnitId} onChange={(e) => setSelectedUnitId(e.target.value)} required className={selectField}>
                    {units.map((u: any) => <option key={u.id} value={u.id}>{u.termName} · Unit {u.sequenceOrder}: {u.title}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="lesson-minutes" className={fieldLabel}>Time in minutes</label>
                  <input id="lesson-minutes" type="number" min={5} max={120} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 20)} className={field} />
                </div>
              </div>
              <ObjectiveList objectives={objectives} draft={newObjective} onDraft={setNewObjective} onAdd={handleAddObjective} onRemove={handleRemoveObjective} />
            </div>
          </Panel>

          <Panel icon={<ListChecks />} title="Skills" action={<span className="text-sm text-slate-600">{selectedSkillIds.length} chosen</span>}>
            <p className="mb-3 text-sm text-slate-600">Tick the skills this lesson teaches. Mastery is measured on them.</p>
            <SkillPicker skills={skillsList} chosen={selectedSkillIds} onToggle={toggleSkill} unitId={selectedUnitId} />
          </Panel>

          {error && <p role="alert" className={noteError}>{error}</p>}
          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => handleNav("/teacher/lessons")} className={btnOutline}>Cancel</button>
            <button type="submit" disabled={saving || !title.trim() || blockedByAuth} className={btnPrimary}>{saving ? "Creating…" : "Create Lesson"}</button>
          </div>
        </form>

        <Panel icon={<FileUp />} title="Start from a Document" testId="import-card" className="max-xl:order-first">
          <p className="text-sm text-slate-600 leading-relaxed">Upload a Word, PDF or text file of the lesson. You get a draft in the document's own words, to check and edit. Answer keys are left out, and questions are not created from the file.</p>
          <form onSubmit={handleImport} className="mt-4 space-y-4">
            <div>
              <label htmlFor="import-file" className={fieldLabel}>Lesson document</label>
              <input
                id="import-file"
                type="file"
                data-testid="import-file"
                accept=".docx,.pdf,.txt"
                onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                className="block w-full rounded-lg border border-[#C9D3EA] bg-white p-1.5 text-sm text-slate-700 file:mr-3 file:min-h-[34px] file:cursor-pointer file:rounded-md file:border-0 file:bg-[#E7EEFD] file:px-3.5 file:text-sm file:font-semibold file:text-tuklas-primary"
              />
            </div>
            <div>
              <label htmlFor="import-unit" className={fieldLabel}>Unit</label>
              <select id="import-unit" aria-label="Unit for the imported lesson" value={importUnitId || selectedUnitId} onChange={(e) => setImportUnitId(e.target.value)} className={selectField}>
                {units.map((u: any) => <option key={u.id} value={u.id}>{u.termName} · {u.name || u.title}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="import-title" className={fieldLabel}>Lesson title (optional)</label>
              <input id="import-title" type="text" value={importTitle} onChange={(e) => setImportTitle(e.target.value)} placeholder="Leave empty to use the document's title" className={field} />
            </div>
            <label className="flex items-start gap-2.5 text-sm text-slate-800">
              <input type="checkbox" data-testid="import-attach" checked={importAttach} onChange={(e) => setImportAttach(e.target.checked)} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />
              <span>Keep the document with the lesson, so the AI Tutor can use it to help learners. An answer key in it stays hidden from them.</span>
            </label>
            <button type="submit" disabled={importing || !importFile || blockedByAuth} className={btnPrimary}>{importing ? "Importing…" : "Import Draft"}</button>
          </form>
          {importError && <p role="alert" data-testid="import-error" className={`${noteError} mt-4`}>{importError}</p>}
          {importResult && (
            <div data-testid="import-result" className={`${noteOk} mt-4 space-y-2.5`}>
              <p className="font-bold">Draft created: {importResult.title} ({importResult.blocks.length} section{importResult.blocks.length === 1 ? "" : "s"})</p>
              <ul className="list-disc pl-5 text-slate-800 space-y-0.5">
                {importResult.blocks.map((b: any) => <li key={b.id}>{b.title} <span className="text-slate-600">({sectionType(b.type).name})</span></li>)}
              </ul>
              {importResult.skipped.length > 0 && <p data-testid="import-skipped" className="text-slate-800"><b>Left out:</b> {importResult.skipped.map((s: any) => `${s.title} (${s.reason})`).join(" ")}</p>}
              {importResult.warnings.length > 0 && (
                <div data-testid="import-warnings" className="text-slate-800">
                  <b>Please check:</b>
                  <ul className="list-disc pl-5">{importResult.warnings.map((w: string, i: number) => <li key={i}>{w}</li>)}</ul>
                </div>
              )}
              {importResult.attached && <p data-testid="import-attached" className="text-slate-800">The document is attached to the lesson for the AI Tutor.</p>}
              <button type="button" onClick={() => handleNav(`/teacher/lessons/${importResult.lessonId}/edit`)} className={btnPrimary}>Open in the editor</button>
            </div>
          )}
        </Panel>
      </div>
    </StaffPage>
  );
}
