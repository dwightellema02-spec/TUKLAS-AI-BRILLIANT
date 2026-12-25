import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, BookOpen, GraduationCap, ListChecks, Plus, Settings2 } from "lucide-react";
import { AddUnitForm } from "@/components/teacher/AddUnitForm";
import { Chip, StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { MathText } from "@/components/ui/MathText";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnLink, btnOutline, btnPrimary } from "@/components/ui/styles";

export interface TeacherCurriculumPageProps {
  onNavigate?: (path: string) => void;
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const moveButton = "w-9 h-9 flex items-center justify-center rounded-lg border border-[#C9D3EA] bg-white text-slate-600 hover:border-tuklas-primary hover:text-tuklas-primary disabled:opacity-40 disabled:hover:border-[#C9D3EA] disabled:hover:text-slate-600";

export default function TeacherCurriculumPage({ onNavigate }: TeacherCurriculumPageProps) {
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const details = useRef<HTMLDivElement>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchCurriculum = React.useCallback(async (selectId?: string) => {
    setFailed(false);
    try {
      const res = await fetch("/api/curriculum");
      if (res.ok) {
        const json = await res.json();
        setCurriculum(json.data || []);
        // Default select first unit if available (or the unit that was just added)
        const firstUnit = (json.data?.[0]?.grades?.[0]?.terms ?? []).flatMap((t: any) => t.units ?? [])[0];
        if (selectId) setSelectedUnitId(selectId);
        else if (firstUnit) setSelectedUnitId((cur: any) => cur ?? firstUnit.id);
      } else setFailed(true);
    } catch (err) {
      console.error("Error fetching curriculum:", err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { fetchCurriculum(); }, [fetchCurriculum]);

  const currentSubject = curriculum[0];
  const currentGrade = currentSubject?.grades?.[0];
  // every term of the grade, not only the first: a unit is shown with the term it belongs to
  const terms: any[] = currentGrade?.terms || [];
  const units: any[] = terms.flatMap((t: any) => (t.units || []).map((u: any) => ({ ...u, termName: t.name })));
  const [moveError, setMoveError] = useState<string | null>(null);
  const termUnits = (u: any) => units.filter((x: any) => x.termName === u.termName);
  const canMove = (u: any, d: number) => { const l = termUnits(u); const i = l.findIndex((x: any) => x.id === u.id); return i + d >= 0 && i + d < l.length; };
  const moveUnit = async (u: any, d: number) => {
    const l = termUnits(u); const i = l.findIndex((x: any) => x.id === u.id);
    const ids = l.map((x: any) => x.id); [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    const termNumber = Number(String(u.termName).replace(/\D/g, ""));
    setMoveError(null); setSelectedUnitId(u.id);
    const res = await fetch(`/api/terms/${termNumber}/reorder-units`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderedUnitIds: ids }) });
    if (!res.ok) setMoveError((await res.json().catch(() => ({}))).error || "The units could not be reordered");
    else fetchCurriculum(u.id);
  };
  const selectedUnit = units.find((u: any) => u.id === selectedUnitId) || units[0];
  const choose = (id: string) => {
    setSelectedUnitId(id);
    // on a narrow screen the details are below the list
    if (window.innerWidth < 1280) requestAnimationFrame(() => details.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };

  if (loading) return <PageState loading title="Opening the curriculum…" />;
  if (failed && units.length === 0) return <PageState title="The curriculum could not be loaded" text="Check the internet connection, then try again." onRetry={() => fetchCurriculum()} />;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons", path: "/teacher/lessons" }, { label: "Curriculum" }]}
        onNavigate={handleNav}
        title="Curriculum"
        text="The units of the subject, with the lessons, competencies and skills in each one."
        chips={
          <>
            <Chip icon={<BookOpen />}>{currentSubject?.name || "Mathematics"}</Chip>
            <Chip icon={<GraduationCap />}>{currentGrade?.name || "Grade 7"}</Chip>
            <Chip>{terms.map((t: any) => t.name).join(", ") || "Term 1"}</Chip>
          </>
        }
        actions={
          <>
            <button type="button" onClick={() => handleNav("/teacher/lessons")} className={btnOutline}>All Lessons</button>
            <button type="button" onClick={() => handleNav("/teacher/lessons/new")} className={btnPrimary}><Plus className="w-4 h-4" />New Lesson</button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start">
        <Panel title="Units" action={<span className="text-sm text-slate-600">{count(units.length, "unit")}</span>}>
          <ul className="space-y-2.5">
            {units.map((unit: any) => {
              const isSelected = unit.id === selectedUnit?.id;
              return (
                <li key={unit.id} className={`rounded-xl border p-3.5 ${isSelected ? "border-tuklas-primary bg-[#F1F5FE]" : "border-[#D9E2F5] hover:bg-[#F8FAFF]"}`}>
                  <button type="button" onClick={() => choose(unit.id)} aria-pressed={isSelected} className="block w-full text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary focus-visible:ring-offset-2">
                    <span className="block text-[13px] font-semibold text-tuklas-primary">{unit.termName} · Unit {unit.sequenceOrder}</span>
                    <span className="block mt-0.5 text-[15px] font-semibold text-tuklas-topbar leading-snug">{unit.title}</span>
                  </button>
                  <div className="mt-1.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-600">{count(unit.lessons?.length || 0, "lesson")}</span>
                    {termUnits(unit).length > 1 && (
                      <span className="flex gap-1.5">
                        <button type="button" aria-label={`Move ${unit.title} up`} title="Move up" disabled={!canMove(unit, -1)} onClick={() => moveUnit(unit, -1)} className={moveButton}><ArrowUp className="w-4 h-4" /></button>
                        <button type="button" aria-label={`Move ${unit.title} down`} title="Move down" disabled={!canMove(unit, 1)} onClick={() => moveUnit(unit, 1)} className={moveButton}><ArrowDown className="w-4 h-4" /></button>
                      </span>
                    )}
                  </div>
                  {moveError && isSelected && <p role="alert" className="mt-1.5 text-sm text-[#B42318]">{moveError}</p>}
                </li>
              );
            })}
          </ul>
          <div className="mt-3"><AddUnitForm defaultTerm={Math.min(3, Math.max(1, terms.length + (terms.length < 3 ? 1 : 0)))} onCreated={(u: any) => fetchCurriculum(u?.id)} /></div>
        </Panel>

        <div ref={details} className="space-y-4 xl:space-y-5 min-w-0 scroll-mt-24">
          {selectedUnit ? (
            <>
              <Panel title={selectedUnit.title} action={<span className="text-sm text-slate-600 whitespace-nowrap max-sm:hidden">{selectedUnit.termName} · Unit {selectedUnit.sequenceOrder}</span>}>
                {selectedUnit.description && <p className="text-[15px] text-slate-700 leading-relaxed">{selectedUnit.description}</p>}
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => handleNav("/teacher/lessons/new")} className={btnPrimary}><Plus className="w-4 h-4" />Add Lesson</button>
                  <button type="button" onClick={() => handleNav(`/teacher/curriculum/${selectedUnit.id}`)} className={btnOutline}><Settings2 className="w-4 h-4" />Manage This Unit</button>
                </div>
              </Panel>

              <Panel icon={<BookOpen />} title={`Lessons in This Unit (${selectedUnit.lessons?.length || 0})`}>
                {!selectedUnit.lessons?.length ? (
                  <p className="text-sm text-slate-600">No lessons in this unit yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E8EEFB]">
                    {selectedUnit.lessons.map((lesson: any) => (
                      <li key={lesson.id} className="flex flex-col md:flex-row md:items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{lesson.title}</h3>
                          {lesson.description && <p className="mt-0.5 text-sm text-slate-700 line-clamp-2">{lesson.description}</p>}
                          <p className="mt-0.5 text-sm text-slate-600">{lesson.estimatedMinutes} min • {count(lesson.learningObjectives?.length || 0, "objective")}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                          <StatusPill status={lesson.status} />
                          <button type="button" onClick={() => handleNav(`/teacher/lessons/${lesson.id}/edit`)} aria-label={`Edit ${lesson.title}`} className={btnLink}>Edit</button>
                          <button type="button" onClick={() => handleNav(`/teacher/lessons/${lesson.id}/preview`)} aria-label={`View ${lesson.title} as a learner`} className={btnLink}>View as Learner</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel icon={<ListChecks />} title="Competencies and Skills">
                {!selectedUnit.competencies?.length ? (
                  <p className="text-sm text-slate-600">No competencies yet. Add them with "Manage This Unit".</p>
                ) : (
                  <ul className="space-y-3">
                    {selectedUnit.competencies.map((comp: any) => (
                      <li key={comp.id} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4">
                        <p className="text-[13px] font-semibold text-tuklas-primary">{comp.code}</p>
                        <div className="mt-0.5 text-[15px] font-semibold text-tuklas-topbar leading-snug"><MathText content={comp.statement} /></div>
                        {comp.skills?.length > 0 ? (
                          <ul className="mt-2.5 divide-y divide-[#E8EEFB] border-t border-[#E8EEFB]">
                            {comp.skills.map((skill: any) => (
                              <li key={skill.id} className="flex items-baseline justify-between gap-4 py-2 text-sm text-slate-800"><span className="min-w-0">{skill.title}</span><span className="shrink-0 text-slate-600">Difficulty {skill.difficulty} of 5</span></li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm text-slate-600">No skills yet.</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </>
          ) : (
            <Panel><p className="text-sm text-slate-600">No units yet. Add the first one on this page.</p></Panel>
          )}
        </div>
      </div>
    </StaffPage>
  );
}
