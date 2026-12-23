import React, { useState, useEffect } from "react";
import { ArrowRight, GraduationCap, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { Chip, StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { btnPrimary, noteWarn, selectField } from "@/components/ui/styles";
import {
  TeacherQuickActions,
  TeacherStatsOverview,
  MasteryDistributionCard,
  GroupRecommendationsCard,
  AssessmentPerformanceCard,
  LessonPerformanceCard,
  DifficultSkillsCard,
  NeedsAttentionPanel,
  TeacherActivityTimeline,
  TeacherAIAssistantModal,
} from "@/components/teacher";
import type { TeacherDashboardDataDTO } from "@/lib/teacher/teacher-types";

export interface TeacherPageProps {
  onNavigate?: (path: string) => void;
}

/** The teacher's first screen: who needs help, which skills are difficult, and how the classes are doing. */
export default function TeacherPage({ onNavigate }: TeacherPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<TeacherDashboardDataDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const [classFilter, setClassFilter] = useState("");
  const [allClasses, setAllClasses] = useState<Array<{ id: string; name: string }>>([]);

  const loadDashboard = async (classId: string = classFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teacher/dashboard${classId ? `?classId=${encodeURIComponent(classId)}` : ""}`);
      if (!res.ok) {
        throw new Error(`Failed to load teacher dashboard (${res.status})`);
      }
      const json = await res.json();
      setDashboardData(json.data);
      if (!classId) setAllClasses((json.data.classes || []).map((c: any) => ({ id: c.id, name: c.name })));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dashboard data";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === "TEACHER" || user.role === "ADMIN")) {
      loadDashboard(classFilter);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading, classFilter]);

  if ((loading || authLoading) && !dashboardData) return <PageState loading title="Loading your dashboard..." />;
  if (error || !dashboardData) return <PageState title="We couldn't load your dashboard" text={error || "Please try again."} onRetry={() => loadDashboard()} />;

  const { teacher, stats, classes, masteryDistribution, difficultSkills, needsAttention, groupRecommendations, assessmentPerformance, lessonPerformance, dataNotes, recentActivity } = dashboardData;
  const years = [...new Set(classes.map((c) => c.schoolYear).filter(Boolean))];
  const askAI = () => setAiAssistantOpen(true);
  const openLearner = (id: string) => handleNav(`/teacher/students/${id}`);

  return (
    <StaffPage>
      <StaffHead
        title={`Welcome back, ${teacher.name}!`}
        text="See who needs help, which skills are difficult, and how your classes are doing."
        chips={<>
          <Chip icon={<GraduationCap />}>{classes.length} Active Class{classes.length === 1 ? "" : "es"}</Chip>
          {years.map((y) => <Chip key={y}>S.Y. {y}</Chip>)}
        </>}
        actions={<>
          {(allClasses.length > 1 || classFilter) && (
            <label className="flex items-center gap-2.5 text-sm font-semibold text-tuklas-topbar">
              Show
              <select id="class-filter" data-testid="class-filter" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className={`${selectField} w-auto! min-w-[180px] max-w-[260px]`}>
                <option value="">All my classes</option>
                {allClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          )}
          <button type="button" onClick={askAI} className={btnPrimary}><Sparkles className="w-4 h-4" />Ask AI Assistant</button>
        </>}
      />

      {(dataNotes ?? []).map((n, i) => <p key={i} data-testid="data-note" role="note" className={`${noteWarn} mt-4`}>{n}</p>)}

      {classes.length === 0 && !classFilter && (
        <section data-testid="first-class" className="mt-5 bg-white rounded-2xl border-[1.5px] border-tuklas-primary/40 shadow-card p-5 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex-1 min-w-[240px]">
            <h2 className="text-lg font-bold text-tuklas-topbar">Create your first class</h2>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">You will get a class code. Learners who type it in appear here, with their progress.</p>
          </div>
          <button type="button" onClick={() => handleNav("/teacher/classes")} className={btnPrimary}>Create a class<ArrowRight aria-hidden="true" className="w-4 h-4" /></button>
        </section>
      )}

      <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
        <div className="mt-5"><TeacherStatsOverview stats={stats} onNavigateStudents={() => handleNav("/teacher/students")} onNavigateLessons={() => handleNav("/teacher/lessons")} onNavigateClasses={() => handleNav("/teacher/classes")} /></div>

        <div className="mt-4 xl:mt-5 grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
          <div className="xl:space-y-5 min-w-0 max-xl:contents">
            <NeedsAttentionPanel signals={needsAttention} onSelectStudent={openLearner} />
            <MasteryDistributionCard distribution={masteryDistribution} first={8} />
            <LessonPerformanceCard items={lessonPerformance ?? []} />
            <TeacherActivityTimeline activities={recentActivity} />
          </div>
          <div className="xl:space-y-5 min-w-0 max-xl:contents">
            <TeacherQuickActions
              className="max-xl:order-first"
              onCreateLesson={() => handleNav("/teacher/lessons/new")}
              onManageLessons={() => handleNav("/teacher/lessons")}
              onViewStudents={() => handleNav("/teacher/students")}
              onCreatePractice={() => handleNav("/teacher/practice-sets")}
              onAskAI={askAI}
            />
            <DifficultSkillsCard skills={difficultSkills} onInspectSkill={(skillId) => handleNav(`/teacher/students?skillId=${skillId}`)} />
            <GroupRecommendationsCard items={groupRecommendations ?? []} onSelectStudent={openLearner} />
            <AssessmentPerformanceCard items={assessmentPerformance ?? []} onOpen={(id) => handleNav(`/teacher/assessments/${id}`)} />
          </div>
        </div>
      </div>

      <TeacherAIAssistantModal isOpen={aiAssistantOpen} onClose={() => setAiAssistantOpen(false)} />
    </StaffPage>
  );
}
