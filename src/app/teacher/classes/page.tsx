import React, { useState, useEffect } from "react";
import { ArrowRight, GraduationCap, Plus } from "lucide-react";
import { authFetch } from "@/lib/auth/auth-context";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, selectField } from "@/components/ui/styles";
import type { ClassSummaryDTO } from "@/lib/teacher/teacher-types";

export interface TeacherClassesPageProps {
  onNavigate?: (path: string) => void;
}

export default function TeacherClassesPage({ onNavigate }: TeacherClassesPageProps) {
  const [classes, setClasses] = useState<ClassSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/teacher/classes");
      if (!res.ok) throw new Error("Failed to load classes");
      const json = await res.json();
      setClasses(json.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error fetching classes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const [newName, setNewName] = useState("");
  const [newGrade, setNewGrade] = useState("7");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await authFetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, gradeLevel: Number(newGrade) }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not create the class");
      setNewName("");
      await fetchClasses();
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Could not create the class");
    } finally {
      setCreating(false);
    }
  };

  if (loading && classes.length === 0) return <PageState loading title="Loading your classes" />;

  return (
    <StaffPage>
      <StaffHead title="Classes" text="Open a class to see its learners, RMA results, lesson access, assignments and skill mastery." />

      <Panel icon={<Plus />} title="Create a class" className="mt-5">
        <form onSubmit={handleCreate} data-testid="create-class-form" className="flex flex-col sm:flex-row sm:items-end gap-3.5">
          <div className="flex-1 max-w-xl">
            <label htmlFor="new-class-name" className={fieldLabel}>New class name</label>
            <input id="new-class-name" required minLength={2} maxLength={80} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Grade 7 - Rizal" className={field} />
          </div>
          <div className="sm:w-28">
            <label htmlFor="new-class-grade" className={fieldLabel}>Grade</label>
            <select id="new-class-grade" value={newGrade} onChange={(e) => setNewGrade(e.target.value)} className={selectField}>
              {[7, 8, 9, 10, 11, 12].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <button type="submit" disabled={creating} className={btnPrimary}>{creating ? "Creating..." : "Create class"}</button>
        </form>
        {createError && <p role="alert" className={`${noteError} mt-3`}>{createError}</p>}
      </Panel>

      {error && (
        <div role="alert" className={`${noteError} mt-5 flex flex-wrap items-center justify-between gap-3`}>
          <span>{error}</span>
          <button type="button" onClick={fetchClasses} className={btnOutline}>Try again</button>
        </div>
      )}

      {!error && classes.length === 0 && (
        <div className="mt-5 bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-6 py-12 text-center">
          <span aria-hidden="true" className="mx-auto w-12 h-12 rounded-full bg-[#E7EEFD] text-tuklas-primary flex items-center justify-center"><GraduationCap className="w-6 h-6" /></span>
          <p className="mt-3 text-base font-bold text-tuklas-topbar">You have no class yet</p>
          <p className="mt-1 text-sm text-slate-600">Create one above. You will get a class code to give to your learners.</p>
        </div>
      )}

      {classes.length > 0 && (
        <ul className="mt-5 grid gap-5 md:grid-cols-2 min-[1400px]:grid-cols-3">
          {classes.map((cls) => (
            <li key={cls.id}>
              <a
                href={`/teacher/classes/${cls.id}`}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); handleNav(`/teacher/classes/${cls.id}`); }}
                className="group block h-full bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-5 hover:border-tuklas-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary"
              >
                <span className="flex items-start gap-3.5">
                  <span aria-hidden="true" className="w-11 h-11 shrink-0 rounded-xl bg-[#DDE9FE] text-tuklas-primary flex items-center justify-center"><GraduationCap className="w-[22px] h-[22px]" /></span>
                  <span className="min-w-0">
                    <span className="block text-lg font-bold text-tuklas-topbar leading-snug group-hover:text-tuklas-primary">{cls.name}</span>
                    <span className="block text-sm text-slate-600">Grade {cls.gradeLevel} {cls.subject} • S.Y. {cls.schoolYear}</span>
                  </span>
                </span>
                <span className="mt-4 grid grid-cols-3 gap-2.5">
                  {[["Learners", cls.totalStudents], ["Active", cls.activeStudents], ["Average progress", `${cls.averageProgress}%`]].map(([label, value]) => (
                    <span key={label} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-3 py-2.5">
                      <span className="block text-xl font-bold text-tuklas-topbar leading-tight">{value}</span>
                      <span className="block text-[13px] text-slate-600">{label}</span>
                    </span>
                  ))}
                </span>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-tuklas-primary group-hover:underline">Open class<ArrowRight aria-hidden="true" className="w-4 h-4" /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </StaffPage>
  );
}
