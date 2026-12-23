import React, { useState, useEffect } from "react";
import { useAuth, authFetch } from "@/lib/auth/auth-context";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/Button";
import {
  WelcomeHeader,
  RmaStartingPointCard,
  YourProgressCard,
  LearningPathStrip,
  RecentActivityCard,
  NeedHelpCard,
  QuickHelpTopics,
  AdaptiveNextStepCard,
} from "@/components/dashboard";
import type { PathNode } from "@/components/dashboard";
import { dayStreak } from "@/lib/dashboard/day-streak";
import { getData } from "@/lib/api/get-data";
import { findPracticeSetId } from "@/lib/practice/find-practice";
import { StudentClassesCard } from "@/components/classroom/StudentClassesCard";
import { AITutorPanel } from "@/components/ai/AITutorPanel";
import { OPEN_TUTOR_EVENT } from "@/components/shared/LearnerShell";
import type { StudentDashboardDataDTO } from "@/lib/dashboard/student-dashboard-types";
import type { AdaptiveRecommendationDTO } from "@/lib/adaptive/adaptive-types";
import { GraduationCap, Lock, RotateCcw, Loader2 } from "lucide-react";

export interface StudentPageProps {
  onNavigate?: (path: string) => void;
}

export default function StudentPage({ onNavigate }: StudentPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Dashboard Data State
  const [dashboardData, setDashboardData] = useState<StudentDashboardDataDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshingRec, setRefreshingRec] = useState(false);
  // Lessons for "My Learning Path" and practice dates for the day streak (null while loading)
  const [pathNodes, setPathNodes] = useState<PathNode[] | null>(null);
  const [practiceDates, setPracticeDates] = useState<string[] | null>(null);

  // AI Tutor Modal / Drawer State
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState<any>({
    lessonTitle: "Numbers and Algebraic Expressions",
    skillTitle: "Integers & Operations",
  });

  const handleNav = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.pathname = path;
    }
  };

  // Load Dashboard Data from /api/student/dashboard
  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/student/dashboard");
      if (!res.ok) {
        throw new Error(`Failed to load dashboard data (Status ${res.status})`);
      }
      const json = await res.json();
      setDashboardData(json.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load learning dashboard";
      console.warn("Student dashboard fetch error:", err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboard();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (!user) return;
    getData("/api/student/learning-path").then((d) => setPathNodes(d?.learningPath ?? []));
    getData("/api/student/practice-history").then((d) => setPracticeDates((d ?? []).flatMap((s: any) => [s.startedAt, s.completedAt]).filter(Boolean)));
  }, [user]);

  // Handle Continuing a Lesson
  const handleContinueLesson = (lessonId: string, _sectionIndex?: number) => {
    handleNav(`/student/lessons/${lessonId}`);
  };

  // Handle Starting Adaptive Activity
  const handleStartAdaptiveActivity = async (rec: AdaptiveRecommendationDTO) => {
    if (rec.recommendedActivityType === "PRACTICE_SET") {
      const practiceSetId = rec.recommendedPracticeSetId || rec.recommendedActivityId || (await findPracticeSetId(rec.skillId));
      if (practiceSetId) handleNav(`/student/practice/${practiceSetId}`);
      else window.alert("Your teacher has not published a practice set yet.");
    } else if (rec.lessonId) {
      handleNav(`/student/lessons/${rec.lessonId}`);
    } else {
      const practiceSetId = await findPracticeSetId(rec.skillId);
      if (practiceSetId) handleNav(`/student/practice/${practiceSetId}`);
      else window.alert("Your teacher has not published a practice set yet.");
    }
  };

  // Handle Recalculating / Refreshing Adaptive Guidance
  const handleRefreshAdaptive = async () => {
    setRefreshingRec(true);
    try {
      const res = await authFetch("/api/student/adaptive/recommendation/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const json = await res.json();
        if (dashboardData) {
          setDashboardData({
            ...dashboardData,
            adaptiveRecommendation: json.data || null,
          });
        }
      }
    } catch (err) {
      console.warn("Failed to refresh adaptive recommendation:", err);
    } finally {
      setRefreshingRec(false);
    }
  };

  // Handle Dismissing Recommendation
  const handleDismissAdaptive = async (recId: string) => {
    try {
      await authFetch(`/api/student/adaptive/recommendation/${recId}/dismiss`, { method: "POST" });
      if (dashboardData) {
        setDashboardData({
          ...dashboardData,
          adaptiveRecommendation: null,
        });
      }
    } catch (err) {
      console.warn("Failed to dismiss adaptive recommendation:", err);
    }
  };

  // Handle Quick Topic Click from Need Help Section
  const handleSelectHelpTopic = (topicItem: any) => {
    setTutorContext({
      lessonTitle: dashboardData?.continueLearning?.title || "Integers",
      skillTitle: topicItem.topic,
      questionPrompt: topicItem.prompt,
    });
    setAiTutorOpen(true);
  };

  // Handle General AI Tutor Launch
  const handleOpenGeneralChat = () => {
    setTutorContext({
      lessonTitle: dashboardData?.continueLearning?.title || "Grade 7 Mathematics",
      skillTitle: "Integers and Real-World Applications",
    });
    setAiTutorOpen(true);
  };

  // The learner layout's "AI Tutor" buttons ask the dashboard to open its tutor panel.
  useEffect(() => {
    const open = () => handleOpenGeneralChat();
    window.addEventListener(OPEN_TUTOR_EVENT, open);
    return () => window.removeEventListener(OPEN_TUTOR_EVENT, open);
  });

  // 1. Unauthenticated Gate
  if (!authLoading && !user) {
    return (
      <div className="py-12 sm:py-20 bg-slate-50 min-h-[calc(100vh-140px)]">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 shadow-2xs">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">Student Area Protected</h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Please sign in with a Student account to access your personalized MATATAG learning dashboard, adaptive practice, and skill mastery insights.
            </p>
            <div className="space-y-3">
              <Button
                variant="primary"
                fullWidth
                onClick={() => setAuthModalOpen(true)}
                className="gap-2 font-bold"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Sign In as Student</span>
              </Button>
              <Button variant="ghost" fullWidth onClick={() => handleNav("/")}>
                Return to Home
              </Button>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} defaultRole="STUDENT" />
      </div>
    );
  }

  // 2. Loading State
  if (loading || authLoading) {
    return (
      <div className="py-20 bg-slate-50 min-h-[calc(100vh-140px)] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <h2 className="text-sm font-bold text-slate-800">
          Loading your learning dashboard...
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Gathering your interactive lessons, adaptive steps, and skill masteries.
        </p>
      </div>
    );
  }

  // 3. Error State
  if (error || !dashboardData) {
    return (
      <div className="py-16 bg-slate-50 min-h-[calc(100vh-140px)]">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-2">Could Not Load Dashboard</h2>
            <p className="text-sm text-slate-500 mb-6">{error || "Unexpected data error"}</p>
            <Button variant="primary" onClick={loadDashboard} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const {
    student,
    curriculum,
    continueLearning,
    adaptiveRecommendation,
    progressSummary,
    recentActivity,
    quickHelpTopics,
    rmaStartingPoint,
  } = dashboardData;

  const streak = practiceDates === null ? null : dayStreak([...practiceDates, ...recentActivity.map((a) => a.timestamp)]);

  // One grid for every screen size: the order on a phone and on a computer is set with the "order" classes.
  return (
    <div className="px-4 lg:px-6 pt-4 lg:pt-1 pb-8">
      <div className="max-w-[1480px] mx-auto space-y-4 lg:space-y-5">
        <WelcomeHeader studentName={student.name} gradeLevel={student.gradeLevel || 7} subject={curriculum.subject} term={curriculum.term} />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-14 gap-4 lg:gap-5 md:grid-flow-row-dense">
          {/* Phase 52: where the learner starts, from the class's RMA results (never the classification itself) */}
          <div className="order-1 md:col-span-2 xl:col-span-8 2xl:col-span-9 min-w-0">
            <RmaStartingPointCard
              data={rmaStartingPoint ?? null}
              continueData={continueLearning}
              onContinue={() => handleContinueLesson(continueLearning.lessonId, continueLearning.currentSectionIndex)}
              onOpenLesson={(id) => handleNav(`/student/lessons/${id}`)}
            />
          </div>
          <div className="order-3 md:order-2 xl:col-span-6 2xl:col-span-5 min-w-0">
            <YourProgressCard unit={curriculum.unit} summary={progressSummary} streak={streak} />
          </div>
          <div className="order-7 md:order-3 md:col-span-2 xl:col-span-8 2xl:col-span-9 min-w-0">
            <LearningPathStrip nodes={pathNodes} onOpenLesson={(id) => handleNav(`/student/lessons/${id}`)} onViewAll={() => handleNav("/student/learning-path")} />
          </div>
          <div className="order-6 md:order-4 xl:col-span-6 2xl:col-span-5 min-w-0">
            <RecentActivityCard activities={recentActivity} onNavigateItem={(url) => handleNav(url)} onOpenHistory={() => handleNav("/student/practice")} />
          </div>
          <div className="order-8 md:order-5 xl:col-span-5 min-w-0">
            <NeedHelpCard onOpenChat={handleOpenGeneralChat} />
          </div>
          <img src="/images/believe-learn-achieve.png" alt="Believe. Learn. Achieve." className="hidden xl:block xl:order-7 xl:col-span-4 w-full h-auto self-end rounded-2xl" />
          <div className="order-2 md:order-8 xl:col-span-7 min-w-0">
            <AdaptiveNextStepCard
              recommendation={adaptiveRecommendation}
              onStartActivity={handleStartAdaptiveActivity}
              onAskTutor={(rec) => {
                setTutorContext({
                  lessonId: rec.lessonId || undefined,
                  skillId: rec.skillId || undefined,
                  skillTitle: rec.skillTitle,
                  questionPrompt: rec.explanation?.reason || rec.reason || "Adaptive learning assistance",
                });
                setAiTutorOpen(true);
              }}
              onDismiss={handleDismissAdaptive}
              onRefresh={handleRefreshAdaptive}
              refreshing={refreshingRec}
            />
          </div>
          <StudentClassesCard
            onOpenLesson={(id) => handleNav(`/student/lessons/${id}`)}
            onOpenPractice={(id) => handleNav(`/student/practice/${id}`)}
            onOpenAssessments={() => handleNav("/student/assessments")}
            onViewAll={() => handleNav("/student/classes")}
            classesClassName="order-4 md:order-9 xl:col-span-7"
            joinClassName="order-5 md:order-6 xl:col-span-5"
          />
          <div className="order-9 md:order-10 md:col-span-2 xl:col-span-14 min-w-0">
            <QuickHelpTopics topics={quickHelpTopics} onSelectTopic={handleSelectHelpTopic} />
          </div>
        </div>
      </div>

      {/* Embedded AI Tutor Panel */}
      <AITutorPanel
        isOpen={aiTutorOpen}
        onClose={() => setAiTutorOpen(false)}
        context={tutorContext}
        initialHelpLevel="LEVEL_1_HINT"
      />

      {/* Auth Modal for guest/session renew */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} defaultRole="STUDENT" />
    </div>
  );
}
