import React, { useState, useEffect } from "react";
import { LessonStatus } from "@prisma/client";
import { BookOpen, Eye, Layers, ListChecks } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { ContentBlockEditor, ContentBlock } from "@/components/studio/ContentBlockEditor";
import { DocumentResourceModal } from "@/components/studio/DocumentResourceModal";
import { YouTubeResourceModal } from "@/components/studio/YouTubeResourceModal";
import { LessonResources } from "@/components/teacher/lessons/LessonResources";
import { ObjectiveList } from "@/components/teacher/lessons/ObjectiveList";
import { SkillPicker } from "@/components/teacher/lessons/SkillPicker";
import { MathAuthorizationNotice, useMathAuthorization } from "@/components/teacher/MathAuthorizationNotice";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteInfo, noteOk, textarea } from "@/components/ui/styles";

/** Shown after the status of the lesson was changed. */
const STATUS_DONE: Record<LessonStatus, string> = {
  DRAFT: "The lesson is a draft again.",
  REVIEW: "The lesson is now in review.",
  APPROVED: "The lesson is approved. You can publish it now.",
  PUBLISHED: "The lesson is published. Learners can open it when it is their turn.",
  ARCHIVED: "The lesson is archived. Learners no longer see it.",
};
/** The button that takes the lesson one step further. */
const NEXT_STEP: Partial<Record<LessonStatus, { to: LessonStatus; label: string }>> = {
  DRAFT: { to: "REVIEW", label: "Submit for Review" },
  REVIEW: { to: "APPROVED", label: "Approve" },
  APPROVED: { to: "PUBLISHED", label: "Publish to Learners" },
  ARCHIVED: { to: "DRAFT", label: "Restore as Draft" },
};

export interface TeacherLessonEditorPageProps {
  lessonId: string;
  onNavigate?: (path: string) => void;
}

export default function TeacherLessonEditorPage({
  lessonId,
  onNavigate,
}: TeacherLessonEditorPageProps) {
  const { user } = useAuth();
  const mathAuth = useMathAuthorization();
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // the lesson as it was last saved, to tell whether there are unsaved changes
  const [saved, setSaved] = useState("");

  // Modals
  const [ytModalOpen, setYtModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(20);
  const [objectives, setObjectives] = useState<string[]>([]);
  const [newObjective, setNewObjective] = useState("");
  const [resources, setResources] = useState<any[]>([]);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [allSkills, setAllSkills] = useState<any[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

  /** What a save sends to the server. */
  const draft = {
    title: title.trim(),
    description: description.trim(),
    estimatedMinutes,
    learningObjectives: objectives,
    contentBlocks,
    skillIds: selectedSkillIds,
  };
  const picture = (d: typeof draft) => JSON.stringify({ ...d, contentBlocks: d.contentBlocks.map((b) => [b.type, b.title ?? "", b.content, b.metadata ?? ""]) });
  const changed = !!lesson && picture(draft) !== saved;

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadLessonData = async () => {
    try {
      const [lRes, sRes] = await Promise.all([
        fetch(`/api/lessons/${lessonId}`),
        fetch("/api/skills"),
      ]);

      if (lRes.ok) {
        const lData = await lRes.json();
        const l = lData.data;
        setLesson(l);
        setTitle(l.title || "");
        setDescription(l.description || "");
        setEstimatedMinutes(l.estimatedMinutes || 20);
        setObjectives(l.learningObjectives || []);
        setResources(l.resources || []);
        setContentBlocks(l.contentBlocks || []);
        const skillIds = l.skills?.map((s: any) => s.skillId || s.skill?.id) || l.skillIds || [];
        setSelectedSkillIds(skillIds);
        setSaved(picture({ title: (l.title || "").trim(), description: (l.description || "").trim(), estimatedMinutes: l.estimatedMinutes || 20, learningObjectives: l.learningObjectives || [], contentBlocks: l.contentBlocks || [], skillIds }));
      } else {
        setStatusMessage({ type: "error", text: "Lesson not found." });
      }

      if (sRes.ok) {
        const sData = await sRes.json();
        setAllSkills(sData.data || []);
      }
    } catch (e) {
      console.error("Error loading lesson:", e);
      setStatusMessage({ type: "error", text: "The lesson could not be loaded. Check the internet connection, then try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLessonData();
  }, [lessonId]);

  /** Saves the whole lesson. Returns the reason when it could not be saved. */
  const saveLesson = async (): Promise<string | null> => {
    const res = await fetch(`/api/lessons/${lessonId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return data.error || "The lesson could not be saved.";
    setLesson((cur: any) => ({ ...cur, ...data.data }));
    // new sections get their id from the server. Without it, the next save would make them again and learners' answers to them would be lost.
    const blocks = data.data?.contentBlocks;
    if (Array.isArray(blocks)) setContentBlocks((cur) => (cur.length === blocks.length ? cur.map((b, i) => (b.id ? b : { ...b, id: blocks[i].id })) : cur));
    setSaved(picture(draft));
    return null;
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const problem = await saveLesson();
      setStatusMessage(problem ? { type: "error", text: problem } : { type: "success", text: lesson?.status === "PUBLISHED" ? "Your changes are saved. Learners now see the new version." : "Your changes are saved." });
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "The lesson could not be saved." });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusTransition = async (targetStatus: LessonStatus) => {
    setStatusMessage(null);
    setSaving(true);
    try {
      // First save current content changes. When that fails, the status stays as it is, so nothing is published without them.
      const problem = await saveLesson();
      if (problem) {
        setStatusMessage({ type: "error", text: problem });
        return;
      }

      // Then transition status
      const res = await fetch(`/api/lessons/${lessonId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: "error", text: data.error || "The status could not be changed." });
      } else {
        setLesson((cur: any) => ({ ...cur, ...data.data }));
        setStatusMessage({ type: "success", text: STATUS_DONE[targetStatus] });
      }
    } catch (err: unknown) {
      setStatusMessage({ type: "error", text: err instanceof Error ? err.message : "The status could not be changed." });
    } finally {
      setSaving(false);
    }
  };

  const handleAddObjective = () => {
    if (!newObjective.trim()) return;
    setObjectives([...objectives, newObjective.trim()]);
    setNewObjective("");
  };

  const handleRemoveObjective = (idx: number) => {
    setObjectives(objectives.filter((_, i) => i !== idx));
  };

  const handleAddResource = async (r: any) => {
    const tempRes = { ...r, id: `res_temp_${Date.now()}` };
    setResources((prev) => [...prev, tempRes]);
    if (r.type === "YOUTUBE") {
      try {
        const res = await fetch(`/api/lessons/${lessonId}/video`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: r.title,
            url: r.url,
            youtubeId: r.youtubeId,
            channelName: r.channelName,
            thumbnailUrl: r.thumbnailUrl,
            description: r.description,
            duration: r.duration,
            notes: r.notes,
            metadata: r.metadata,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "The video could not be added.");
        setResources((prev) => prev.map((item) => (item.id === tempRes.id ? json.data : item)));
        setStatusMessage(null);
      } catch (e) {
        setResources((prev) => prev.filter((item) => item.id !== tempRes.id));
        setStatusMessage({ type: "error", text: e instanceof Error ? e.message : "The video could not be added." });
      }
    }
  };

  const handleRemoveResource = async (index: number) => {
    const target = resources[index];
    setResources(resources.filter((_, i) => i !== index));
    if (target?.id && !target.id.startsWith("res_temp_")) {
      try {
        const res = await fetch(`/api/lessons/${lessonId}/resources/${target.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "It could not be removed.");
        setStatusMessage(null);
      } catch (e) {
        setResources((prev) => [...prev.slice(0, index), target, ...prev.slice(index)]);
        setStatusMessage({ type: "error", text: e instanceof Error ? e.message : "It could not be removed." });
      }
    }
  };

  const handleDocumentAdded = (result: { resource: any }) => {
    setResources((prev) => [...prev, result.resource]);
  };

  const toggleSkill = (sId: string) => {
    if (selectedSkillIds.includes(sId)) {
      setSelectedSkillIds(selectedSkillIds.filter((id) => id !== sId));
    } else {
      setSelectedSkillIds([...selectedSkillIds, sId]);
    }
  };

  if (loading) return <PageState loading title="Opening the lesson…" />;
  if (!lesson) return <PageState icon={<BookOpen />} title="Lesson not found" text={statusMessage?.text === "Lesson not found." ? "It may have been deleted." : statusMessage?.text} action={<button type="button" onClick={() => handleNav("/teacher/lessons")} className={btnPrimary}>Go to Lessons</button>} />;

  const currentStatus: LessonStatus = lesson.status;
  const next = NEXT_STEP[currentStatus];
  // the server lets only the author or an administrator change a lesson
  const notMine = user?.role !== "ADMIN" && !!lesson.authorId && lesson.authorId !== user?.id;

  /** Opens the lesson the way learners see it. Changes are saved first, so that they are shown and not lost. */
  const handleView = async () => {
    if (changed && !notMine) {
      if (currentStatus === "PUBLISHED" && !window.confirm("Your changes will be saved first, and learners will see them right away. Continue?")) return;
      setSaving(true);
      const problem = await saveLesson().catch(() => "The lesson could not be saved. Check the internet connection, then try again.");
      setSaving(false);
      if (problem) {
        setStatusMessage({ type: "error", text: problem });
        return;
      }
    }
    handleNav(`/teacher/lessons/${lessonId}/preview`);
  };

  return (
    <StaffPage>
      <MathAuthorizationNotice auth={mathAuth} />
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons", path: "/teacher/lessons" }, { label: "Edit Lesson" }]}
        onNavigate={handleNav}
        title={title || "Untitled Lesson"}
        beside={<StatusPill status={currentStatus} />}
        text={[lesson.unit?.term?.name, lesson.unit?.title].filter(Boolean).join(" • ")}
        actions={
          <>
            <button type="button" disabled={saving} onClick={handleView} className={btnOutline}><Eye className="w-4 h-4" />View as Learner</button>
            {!notMine && (
              <>
                {currentStatus === "PUBLISHED" && <button type="button" disabled={saving} onClick={() => { if (window.confirm("Archive this lesson? Learners will no longer see it.")) handleStatusTransition("ARCHIVED"); }} className={btnOutline}>Archive</button>}
                <button type="button" disabled={saving} onClick={handleSaveDraft} className={next ? btnOutline : btnPrimary}>{saving ? "Saving…" : currentStatus === "PUBLISHED" ? "Save Changes" : "Save Draft"}</button>
                {next && <button type="button" disabled={saving} onClick={() => handleStatusTransition(next.to)} className={btnPrimary}>{next.label}</button>}
              </>
            )}
          </>
        }
      />
      {notMine && <p className={`${noteInfo} mt-4`}>Another teacher wrote this lesson. You can look at it, but only its author or an administrator can change it.</p>}
      {statusMessage?.type === "error" && <p role="alert" className={`${noteError} mt-4`}>{statusMessage.text}</p>}
      {statusMessage?.type === "success" && !changed && <p role="status" className={`${noteOk} mt-4`}>{statusMessage.text}</p>}

      <div className="mt-4 xl:mt-5 grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4 xl:space-y-5 min-w-0">
          <Panel icon={<BookOpen />} title="Lesson Details">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_170px] gap-4">
                <div><label htmlFor="lesson-title" className={fieldLabel}>Lesson title</label><input id="lesson-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={field} /></div>
                <div><label htmlFor="lesson-minutes" className={fieldLabel}>Time in minutes</label><input id="lesson-minutes" type="number" min={5} max={120} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 20)} className={field} /></div>
              </div>
              <div><label htmlFor="lesson-description" className={fieldLabel}>Description</label><textarea id="lesson-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={textarea} /></div>
              <ObjectiveList objectives={objectives} draft={newObjective} onDraft={setNewObjective} onAdd={handleAddObjective} onRemove={handleRemoveObjective} />
            </div>
          </Panel>

          <Panel icon={<Layers />} title={`Lesson Sections (${contentBlocks.length})`}>
            <p className="mb-3 text-sm text-slate-600">Learners go through the sections in this order. Open a section to edit it.</p>
            <ContentBlockEditor blocks={contentBlocks} onChange={setContentBlocks} />
          </Panel>

          {changed && !notMine && (
            <div data-testid="unsaved" className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[#C9D9F9] bg-white px-4 py-2.5 shadow-lg">
              <p className={`text-sm font-medium ${statusMessage?.type === "error" ? "text-[#B42318]" : "text-tuklas-topbar"}`}>{statusMessage?.type === "error" ? statusMessage.text : "You have changes that are not saved yet."}</p>
              <button type="button" disabled={saving} onClick={handleSaveDraft} className={btnPrimary}>{saving ? "Saving…" : "Save Now"}</button>
            </div>
          )}
        </div>

        <div className="space-y-4 xl:space-y-5 min-w-0">
          <LessonResources resources={resources} onAddVideo={() => setYtModalOpen(true)} onAddDocument={() => setDocModalOpen(true)} onRemove={handleRemoveResource} />
          <Panel icon={<ListChecks />} title="Skills" action={<span className="text-sm text-slate-600">{selectedSkillIds.length} chosen</span>}>
            <p className="mb-3 text-sm text-slate-600">Tick the skills this lesson teaches. Mastery is measured on them.</p>
            <SkillPicker skills={allSkills} chosen={selectedSkillIds} onToggle={toggleSkill} unitId={lesson.unitId} />
          </Panel>
        </div>
      </div>

      <YouTubeResourceModal isOpen={ytModalOpen} onClose={() => setYtModalOpen(false)} onAddResource={handleAddResource} />
      <DocumentResourceModal isOpen={docModalOpen} lessonId={lessonId} onClose={() => setDocModalOpen(false)} onResourceAdded={handleDocumentAdded} />
    </StaffPage>
  );
}
