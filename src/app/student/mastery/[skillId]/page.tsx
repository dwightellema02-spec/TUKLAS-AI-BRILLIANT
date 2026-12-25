import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, BarChart3, History, Layers, PencilLine, RotateCcw } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { PageBar } from "@/components/shared/shell/PageBar";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { DifficultyBars, MasteryHistory, MasteryNumbers, MasterySummary, QuestionTypeResults, day, hasDifficulty, hasQuestionTypes } from "@/components/mastery/MasteryEvidence";
import { findPracticeSetId } from "@/lib/practice/find-practice";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";

/** Route: /student/mastery/:skillId. One skill: its level, the evidence for it, and practice to raise it. */
export default function StudentMasteryDetailPage({ skillId, onNavigate }: { skillId: string; onNavigate?: (path: string) => void }) {
  const { user } = useAuth();
  const [mastery, setMastery] = useState<SkillMasteryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadMastery = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/student/mastery/${skillId}`);
      if (!res.ok) throw new Error("Unable to load mastery evaluation for this skill.");
      const json = await res.json();
      setMastery(json.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error loading mastery");
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      setRecalculating(true);
      const res = await fetch(`/api/student/mastery/${skillId}/recalculate`, { method: "POST" });
      if (res.ok) {
        const json = await res.json();
        setMastery(json.data);
      }
    } catch (err) {
      console.warn("Recalculate error:", err);
    } finally {
      setRecalculating(false);
    }
  };

  const handlePractice = async () => {
    const id = await findPracticeSetId(skillId, mastery?.lessonId);
    if (id) handleNav(`/student/practice/${id}`);
    else window.alert("Your teacher has not published a practice set yet.");
  };

  useEffect(() => {
    if (user && skillId) loadMastery();
  }, [user, skillId]);

  const bar = (
    <PageBar>
      <div className="flex items-center gap-3 text-[15px] lg:text-[17px] leading-tight min-w-0">
        <button type="button" onClick={() => handleNav("/student/mastery")} className="shrink-0 inline-flex items-center gap-2 py-1 font-semibold text-tuklas-primary hover:underline">
          <ArrowLeft aria-hidden="true" className="w-[18px] h-[18px]" />
          <span>Skill Mastery</span>
        </button>
        {mastery && <><span aria-hidden="true" className="w-px h-5 bg-[#C9D3EA] shrink-0" /><span className="font-medium text-tuklas-topbar truncate">{mastery.skillTitle}</span></>}
      </div>
    </PageBar>
  );
  if (loading) return <>{bar}<PageState loading title="Loading this skill…" /></>;
  if (error || !mastery) return <>{bar}<PageState icon={<AlertCircle />} title="This skill could not be opened" text={error || "No active record found for this skill."} onRetry={loadMastery} action={<button type="button" onClick={() => handleNav("/student/learning-path")} className={btnOutline}>Return to Learning Path</button>} /></>;

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      {bar}
      <div className="max-w-[1480px] mx-auto grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-5 min-w-0">
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div className="min-w-0">
                <h1 className="text-xl lg:text-[26px] font-bold text-tuklas-topbar leading-tight">{mastery.skillTitle}</h1>
                {mastery.lessonTitle && <p className="mt-1.5 text-sm lg:text-[15px] text-slate-600">Lesson: {mastery.lessonTitle}</p>}
              </div>
              <MasteryBadge level={mastery.status} size="lg" />
            </div>
            <div className="mt-4"><MasterySummary mastery={mastery} /></div>
            <div className="mt-4"><MasteryNumbers mastery={mastery} /></div>
          </Panel>
          {hasDifficulty(mastery) && <Panel icon={<BarChart3 />} title="Results by Question Level"><DifficultyBars mastery={mastery} /></Panel>}
          {hasQuestionTypes(mastery) && <Panel icon={<Layers />} title="Results by Question Type"><QuestionTypeResults mastery={mastery} /></Panel>}
        </div>

        <div className="space-y-5 min-w-0">
          <Panel icon={<PencilLine />} title="Raise This Skill">
            <p className="text-sm text-slate-600 leading-relaxed">Practice questions are the best way to raise your level. Your level is checked again after your answers.</p>
            <button type="button" onClick={handlePractice} className={`${btnPrimary} mt-4 w-full min-h-[46px]!`}>Practice Now <span aria-hidden="true">→</span></button>
            {mastery.lessonId && <button type="button" onClick={() => handleNav(`/student/lessons/${mastery.lessonId}`)} className={`${btnOutline} mt-2.5 w-full min-h-[46px]!`}>Open the Lesson</button>}
          </Panel>
          <Panel icon={<History />} title="How Your Level Changed">
            <MasteryHistory mastery={mastery} />
            <div className="mt-4 pt-3 border-t border-[#E8EEFB] flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="text-[13px] text-slate-500">Last checked {day(mastery.lastEvaluatedAt)}</p>
              <button type="button" onClick={handleRecalculate} disabled={recalculating} className="inline-flex items-center gap-1.5 min-h-[32px] text-sm font-semibold text-tuklas-primary hover:underline disabled:opacity-50">
                <RotateCcw aria-hidden="true" className={`w-4 h-4 ${recalculating ? "animate-spin" : ""}`} />
                {recalculating ? "Checking again…" : "Check Again"}
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
