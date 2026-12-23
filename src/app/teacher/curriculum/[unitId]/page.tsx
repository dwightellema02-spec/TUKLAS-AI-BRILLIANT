import React, { useState, useEffect } from "react";
import { ArrowDown, ArrowUp, BookOpen, GitBranch, Plus } from "lucide-react";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { UnitStructureCard } from "@/components/teacher/UnitStructureCard";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnLink, btnOutline, btnPrimary, fieldLabel, noteError, noteOk, selectField } from "@/components/ui/styles";
import { groupSkillsByUnit } from "@/lib/curriculum/skill-label";

const moveButton = "w-9 h-9 flex items-center justify-center rounded-lg border border-[#C9D3EA] bg-white text-slate-600 hover:border-tuklas-primary hover:text-tuklas-primary disabled:opacity-40 disabled:hover:border-[#C9D3EA] disabled:hover:text-slate-600";
/** The skills needed before a skill. The demo data lists ids, the database lists the links. */
const neededBefore = (skill: any): string[] => skill.prerequisiteIds || skill.prerequisites?.map((p: any) => p.prerequisiteSkillId) || [];

export interface TeacherUnitCurriculumPageProps {
  unitId: string;
  onNavigate?: (path: string) => void;
}

export default function TeacherUnitCurriculumPage({
  unitId,
  onNavigate,
}: TeacherUnitCurriculumPageProps) {
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderChanged, setOrderChanged] = useState(false);
  const [savingReorder, setSavingReorder] = useState(false);
  const [selectedSkillForPrereq, setSelectedSkillForPrereq] = useState<any | null>(null);
  const [selectedPrereqIds, setSelectedPrereqIds] = useState<string[]>([]);
  const [prereqSaving, setPrereqSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [curRes, skillsRes] = await Promise.all([
        fetch("/api/curriculum"),
        fetch("/api/skills"),
      ]);

      if (curRes.ok) {
        const cJson = await curRes.json();
        setCurriculum(cJson.data || []);

        // Find current unit
        const foundUnit = (cJson.data?.[0]?.grades?.[0]?.terms ?? []).flatMap((t: any) => t.units ?? []).find((u: any) => u.id === unitId);

        if (foundUnit && foundUnit.lessons) {
          // Sort by sequenceOrder
          const sorted = [...foundUnit.lessons].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
          setLessons(sorted);
          setOrderChanged(false);
        }
      }

      if (skillsRes.ok) {
        const sJson = await skillsRes.json();
        setSkills(sJson.data || []);
      }
    } catch (e) {
      console.error("Failed to load unit curriculum:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [unitId]);

  // Reorder lessons
  const handleMoveLesson = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === lessons.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...lessons];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    // Update sequence orders
    const updated = reordered.map((l, i) => ({ ...l, sequenceOrder: i + 1 }));
    setLessons(updated);
    setOrderChanged(true);
  };

  const handleSaveLessonOrder = async () => {
    setSavingReorder(true);
    setNotification(null);
    try {
      const orderedIds = lessons.map((l) => l.id);
      const res = await fetch(`/api/units/${unitId}/reorder-lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedLessonIds: orderedIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "The order could not be saved." });
      } else {
        setOrderChanged(false);
        setNotification({ type: "success", message: "The new order of lessons is saved." });
      }
    } catch (e: unknown) {
      setNotification({
        type: "error",
        message: e instanceof Error ? e.message : "The order could not be saved.",
      });
    } finally {
      setSavingReorder(false);
    }
  };

  // Skill prerequisite selection
  const handleSelectSkillForPrereq = (skill: any) => {
    setSelectedSkillForPrereq(skill);
    setSelectedPrereqIds(neededBefore(skill));
    setNotification(null);
  };

  const handleTogglePrereq = (pId: string) => {
    if (selectedPrereqIds.includes(pId)) {
      setSelectedPrereqIds(selectedPrereqIds.filter((id) => id !== pId));
    } else {
      setSelectedPrereqIds([...selectedPrereqIds, pId]);
    }
  };

  const handleSavePrerequisites = async () => {
    if (!selectedSkillForPrereq) return;
    setPrereqSaving(true);
    setNotification(null);

    try {
      const res = await fetch(`/api/skills/${selectedSkillForPrereq.id}/prerequisites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prerequisiteSkillIds: selectedPrereqIds }),
      });

      const data = await res.json();
      if (!res.ok) {
        setNotification({
          type: "error",
          message: data.error || "The skills could not be saved.",
        });
      } else {
        setNotification({
          type: "success",
          message: `The skills needed before "${selectedSkillForPrereq.title}" are saved.`,
        });
        loadData();
      }
    } catch (e: unknown) {
      setNotification({
        type: "error",
        message: e instanceof Error ? e.message : "The skills could not be saved.",
      });
    } finally {
      setPrereqSaving(false);
    }
  };

  const terms: any[] = curriculum?.[0]?.grades?.[0]?.terms ?? [];
  const currentTerm = terms.find((t: any) => (t.units ?? []).some((u: any) => u.id === unitId));
  const currentUnit = currentTerm?.units.find((u: any) => u.id === unitId);

  if (loading && !currentUnit) return <PageState loading title="Opening the unit…" />;
  if (!currentUnit) return <PageState icon={<BookOpen />} title="Unit not found" text="It may have been removed." action={<button type="button" onClick={() => handleNav("/teacher/curriculum")} className={btnPrimary}>Go to the Curriculum</button>} />;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons", path: "/teacher/lessons" }, { label: "Curriculum", path: "/teacher/curriculum" }, { label: `${currentTerm.name} · Unit ${currentUnit.sequenceOrder}` }]}
        onNavigate={handleNav}
        title={currentUnit.title}
        text={currentUnit.description}
        actions={
          <>
            <button type="button" onClick={() => handleNav("/teacher/lessons")} className={btnOutline}>All Lessons</button>
            <button type="button" onClick={() => handleNav("/teacher/lessons/new")} className={btnPrimary}><Plus className="w-4 h-4" />New Lesson</button>
          </>
        }
      />
      {notification && <p role={notification.type === "success" ? "status" : "alert"} className={notification.type === "success" ? noteOk : noteError}>{notification.message}</p>}

      <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start">
        <Panel icon={<BookOpen />} title="Order of Lessons" action={<button type="button" disabled={savingReorder || !orderChanged} onClick={handleSaveLessonOrder} className={btnPrimary}>{savingReorder ? "Saving…" : "Save Order"}</button>}>
          <p className="text-sm text-slate-600">Learners take the lessons in this order. Use the arrows to move a lesson, then save.</p>
          {lessons.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No lessons in this unit yet.</p>
          ) : (
            <ol className="mt-2 divide-y divide-[#E8EEFB]">
              {lessons.map((lesson, idx) => (
                <li key={lesson.id} className="flex items-start sm:items-center gap-3 py-3 last:pb-0">
                  <span aria-hidden="true" className="w-8 h-8 rounded-full bg-[#E7EEFD] text-tuklas-primary text-sm font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{lesson.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                      <StatusPill status={lesson.status} />
                      <span>{lesson.estimatedMinutes} min</span>
                      <button type="button" onClick={() => handleNav(`/teacher/lessons/${lesson.id}/edit`)} aria-label={`Edit ${lesson.title}`} className={btnLink}>Edit</button>
                    </div>
                  </div>
                  <span className="flex gap-1.5 shrink-0">
                    <button type="button" aria-label={`Move ${lesson.title} up`} title="Move up" disabled={idx === 0} onClick={() => handleMoveLesson(idx, "up")} className={moveButton}><ArrowUp className="w-4 h-4" /></button>
                    <button type="button" aria-label={`Move ${lesson.title} down`} title="Move down" disabled={idx === lessons.length - 1} onClick={() => handleMoveLesson(idx, "down")} className={moveButton}><ArrowDown className="w-4 h-4" /></button>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <div className="space-y-4 xl:space-y-5 min-w-0">
          <UnitStructureCard unit={currentUnit} onChanged={loadData} />

          <Panel icon={<GitBranch />} title="Skills Needed First">
            <p className="text-sm text-slate-600">Choose a skill, then tick the skills that come before it. When a learner struggles with the skill, Tuklas suggests reviewing those first.</p>
            <div className="mt-3.5">
              <label htmlFor="prereq-skill" className={fieldLabel}>Skill</label>
              <select id="prereq-skill" value={selectedSkillForPrereq?.id ?? ""} onChange={(e) => { const skill = skills.find((s) => s.id === e.target.value); if (skill) handleSelectSkillForPrereq(skill); else setSelectedSkillForPrereq(null); }} className={selectField}>
                <option value="">Choose a skill…</option>
                {groupSkillsByUnit(skills).map((g) => <optgroup key={g.key} label={g.label}>{g.skills.map((s: any) => <option key={s.id} value={s.id}>{s.title} ({neededBefore(s).length} needed first)</option>)}</optgroup>)}
              </select>
            </div>
            {selectedSkillForPrereq && (
              <fieldset className="mt-4">
                <legend className={fieldLabel}>Needed before "{selectedSkillForPrereq.title}"</legend>
                <div className="max-h-72 overflow-y-auto rounded-xl border border-[#D9E2F5] divide-y divide-[#E8EEFB]">
                  {groupSkillsByUnit(skills.filter((s) => s.id !== selectedSkillForPrereq.id)).map((g) => (
                    <div key={g.key}>
                      <p className="px-3.5 pt-2.5 pb-1 text-[13px] font-semibold text-slate-600">{g.label}</p>
                      {g.skills.map((candidate: any) => (
                        <label key={candidate.id} className={`flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-800 ${selectedPrereqIds.includes(candidate.id) ? "bg-[#F1F5FE] font-semibold" : ""}`}>
                          <input type="checkbox" checked={selectedPrereqIds.includes(candidate.id)} onChange={() => handleTogglePrereq(candidate.id)} className="w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />
                          <span className="min-w-0">{candidate.title}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
                <button type="button" disabled={prereqSaving} onClick={handleSavePrerequisites} className={`${btnPrimary} mt-3.5`}>{prereqSaving ? "Saving…" : "Save Skills Needed First"}</button>
              </fieldset>
            )}
          </Panel>
        </div>
      </div>
    </StaffPage>
  );
}
