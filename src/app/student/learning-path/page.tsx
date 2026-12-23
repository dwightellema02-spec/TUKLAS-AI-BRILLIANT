import React, { useEffect, useState } from "react";
import { BookOpen, Layers, Lock } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { AdaptiveRecommendationCard } from "@/components/adaptive/AdaptiveRecommendationCard";
import { AITutorPanel } from "@/components/ai/AITutorPanel";
import { LessonIcon } from "@/components/dashboard/LessonIcon";
import { LessonRoadmap, RoadmapNode } from "@/components/dashboard/LessonRoadmap";
import { StudentInsightCard } from "@/components/insights/StudentInsightCard";
import { MasteryDetailModal } from "@/components/mastery/MasteryDetailModal";
import { PageBar, PageBarTitle } from "@/components/shared/shell/PageBar";
import { Dialog } from "@/components/ui/Dialog";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { useOpenTutor } from "@/lib/ai/open-tutor";
import { lessonDay, shortLessonTitle } from "@/lib/lessons/lesson-title";
import { findPracticeSetId, findRecommendedPracticeSetId } from "@/lib/practice/find-practice";
import type { AdaptiveRecommendationDTO } from "@/lib/adaptive/adaptive-types";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";
import { termText } from "@/lib/curriculum/skill-label";

export interface StudentLearningPathPageProps {
  onNavigate?: (path: string) => void;
}

export default function StudentLearningPathPage({ onNavigate }: StudentLearningPathPageProps) {
  const { user } = useAuth();
  const [pathData, setPathData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLockedLesson, setSelectedLockedLesson] = useState<RoadmapNode | null>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [adaptiveRec, setAdaptiveRec] = useState<AdaptiveRecommendationDTO | null>(null);
  const [refreshingRec, setRefreshingRec] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState<any>(null);
  const [masteries, setMasteries] = useState<SkillMasteryDTO[]>([]);
  const [selectedMastery, setSelectedMastery] = useState<SkillMasteryDTO | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchLearningPath = async () => {
    try {
      const res = await fetch("/api/student/learning-path");
      if (res.ok) {
        const json = await res.json();
        setPathData(json.data);
      }

      // Fetch student learning insights
      const insRes = await fetch("/api/student/insights");
      if (insRes.ok) {
        const insJson = await insRes.json();
        setInsights(insJson.data || []);
      }

      // Fetch student adaptive recommendation
      const adRes = await fetch("/api/student/adaptive/recommendation");
      if (adRes.ok) {
        const adJson = await adRes.json();
        setAdaptiveRec(adJson.data || null);
      }

      // Fetch student skill masteries (Phase 10)
      const mastRes = await fetch("/api/student/mastery");
      if (mastRes.ok) {
        const mastJson = await mastRes.json();
        setMasteries(mastJson.data || []);
      }
    } catch (err) {
      console.error("Failed to load learning path:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculateMastery = async (skillId: string) => {
    try {
      const res = await fetch(`/api/student/mastery/${skillId}/recalculate`, { method: "POST" });
      if (res.ok) {
        const json = await res.json();
        const updated = json.data;
        setSelectedMastery(updated);
        setMasteries((prev) =>
          prev.map((m) => (m.skillId === skillId ? updated : m))
        );
      }
    } catch (err) {
      console.warn("Failed to recalculate mastery:", err);
    }
  };

  const handleRefreshAdaptive = async () => {
    setRefreshingRec(true);
    try {
      const res = await fetch("/api/student/adaptive/recommendation/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const json = await res.json();
        setAdaptiveRec(json.data || null);
      }
    } catch (err) {
      console.warn("Failed to recalculate recommendation:", err);
    } finally {
      setRefreshingRec(false);
    }
  };

  const handleDismissAdaptive = async (recId: string) => {
    try {
      await fetch(`/api/student/adaptive/recommendation/${recId}/dismiss`, { method: "POST" });
      setAdaptiveRec(null);
    } catch (err) {
      console.warn("Failed to dismiss recommendation:", err);
    }
  };

  const openPractice = (id: string | null) => {
    if (id) handleNav(`/student/practice/${id}`);
    else window.alert("Your teacher has not published a practice set yet.");
  };

  const handleStartAdaptiveActivity = async (rec: AdaptiveRecommendationDTO) => {
    if (rec.recommendedActivityType === "PRACTICE_SET" || !rec.lessonId) openPractice(await findRecommendedPracticeSetId(rec));
    else handleNav(`/student/lessons/${rec.lessonId}`);
  };

  const handleAskTutor = (rec: AdaptiveRecommendationDTO) => {
    setTutorContext({
      lessonId: rec.lessonId || undefined,
      skillId: rec.skillId || undefined,
      lessonTitle: rec.lessonTitle || undefined,
      skillTitle: rec.skillTitle || undefined,
      initialQuery: `Can you explain the key concepts for ${rec.skillTitle || "this skill"} and help me understand what to practice?`,
    });
    setIsTutorOpen(true);
  };

  useEffect(() => {
    fetchLearningPath();
  }, [user]);

  // "AI Tutor" in the menu opens the tutor of this page, about the lesson the learner is on
  useOpenTutor(
    user && !loading
      ? () => {
          const now = pathData?.continueLearning || pathData?.nextRecommended;
          setTutorContext({ lessonId: now?.lessonId, lessonTitle: now?.title });
          setIsTutorOpen(true);
        }
      : null
  );

  const handleLessonClick = (node: RoadmapNode) => {
    if (node.state === "LOCKED") {
      setSelectedLockedLesson(node);
      return;
    }
    handleNav(`/student/lessons/${node.lessonId}`);
  };

  const curriculum = pathData?.curriculum;
  const bar = (
    <PageBar>
      <PageBarTitle over={`${curriculum?.grade || "Grade 7"} ${curriculum?.subject || "Mathematics"}`} title="Learning Path" heading />
    </PageBar>
  );
  if (loading) return <>{bar}<PageState loading title="Loading your learning path…" /></>;
  if (!pathData) return <>{bar}<PageState icon={<BookOpen />} title="Your learning path could not be loaded" text="Check your connection, then try again." onRetry={() => { setLoading(true); fetchLearningPath(); }} /></>;

  const learningPath: RoadmapNode[] = pathData.learningPath || [];
  const nextRecommended = pathData.nextRecommended;
  const unit = curriculum?.unit;
  const percent = unit?.progressPercentage || 0;
  const count = (state: RoadmapNode["state"]) => learningPath.filter((n) => n.state === state).length;
  const counts = [[count("COMPLETED"), "completed"], [count("IN_PROGRESS"), "in progress"], [count("AVAILABLE"), "ready"], [count("LOCKED"), "locked"]].filter(([n]) => n);

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      {bar}
      <div className="max-w-[1480px] mx-auto space-y-5">
        <Panel>
          <div className="flex flex-col md:flex-row md:items-center gap-x-10 gap-y-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-tuklas-primary">{termText(curriculum?.term) || "Term 1"} Curriculum Roadmap</p>
              <h2 className="mt-1 text-xl lg:text-[26px] font-bold text-tuklas-topbar leading-tight">{unit?.title || "Mathematics Grade 7"}</h2>
              <p className="mt-1.5 text-sm lg:text-[15px] text-slate-600 leading-relaxed">{unit?.description || "Your lessons, one after another."}</p>
            </div>
            <div className="md:w-[300px] lg:w-[380px] shrink-0">
              <p className="flex items-baseline justify-between text-sm"><span className="font-semibold text-tuklas-topbar">Your Progress</span><span className="text-lg font-bold text-tuklas-primary">{percent}%</span></p>
              <div role="progressbar" aria-label="Lessons completed" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-3 rounded-full bg-[#D3DFF9] overflow-hidden"><div className="h-full rounded-full bg-tuklas-primary" style={{ width: `${percent}%` }} /></div>
              <p className="mt-2 text-sm text-slate-600">{unit?.completedLessons || 0} of {unit?.totalLessons || 0} lessons completed</p>
            </div>
          </div>

          {nextRecommended && (
            <div className="mt-4 rounded-xl border border-[#BFD3FA] bg-[#EEF4FF] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
              <span className="max-sm:hidden w-14 h-14 shrink-0 rounded-xl bg-white flex items-center justify-center"><LessonIcon title={shortLessonTitle(nextRecommended.title)} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-tuklas-primary">Recommended Next Activity</p>
                <p className="mt-0.5 text-base sm:text-[17px] font-bold text-tuklas-topbar leading-snug">{shortLessonTitle(nextRecommended.title)}</p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {lessonDay(nextRecommended.title) && `${lessonDay(nextRecommended.title)} • `}
                  {nextRecommended.state === "IN_PROGRESS" ? `In progress (${nextRecommended.progressPercentage}%)` : "Ready to start"}
                </p>
              </div>
              <button type="button" onClick={() => handleLessonClick(nextRecommended)} className={`${btnPrimary} min-h-[46px]! px-6 shrink-0`}>
                {nextRecommended.state === "IN_PROGRESS" ? "Continue Lesson" : "Start Lesson"} <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </Panel>

        {/* On a phone the cards about the learner come first, then the lessons, then the note on how lessons open. */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
          <div className="xl:order-last xl:space-y-5 min-w-0 max-xl:contents">
            {adaptiveRec && (
              <AdaptiveRecommendationCard
                recommendation={adaptiveRec}
                onStartActivity={handleStartAdaptiveActivity}
                onAskTutor={handleAskTutor}
                onDismiss={handleDismissAdaptive}
                onRefresh={handleRefreshAdaptive}
                loading={refreshingRec}
              />
            )}
            {insights.length > 0 && (
              <StudentInsightCard
                insight={insights[0]}
                onReviewLesson={(lessonId) => {
                  if (lessonId) handleNav(`/student/lessons/${lessonId}`);
                }}
                onPracticeAgain={async (skillId) => openPractice(await findPracticeSetId(skillId, insights[0].lessonId))}
              />
            )}
            <Panel icon={<Lock />} title="How Lessons Open" className="max-xl:order-last">
              <p className="text-sm text-slate-600 leading-relaxed">Most lessons open after you complete the one before. Some also need a skill from an earlier lesson. Your teacher can open a lesson for you earlier.</p>
            </Panel>
          </div>

          <Panel icon={<Layers />} title="My Lessons" action={<span className="text-sm text-slate-600 max-sm:hidden">{counts.map(([n, name]) => `${n} ${name}`).join(" • ")}</span>}>
            {learningPath.length === 0
              ? <p className="py-8 text-center text-sm text-slate-600">No lessons are published yet.</p>
              : (
                <LessonRoadmap
                  nodes={learningPath}
                  masteries={masteries}
                  onOpen={handleLessonClick}
                  onSkill={(skillId) => {
                    const mastery = masteries.find((m) => m.skillId === skillId);
                    if (mastery) setSelectedMastery(mastery);
                    else handleNav(`/student/mastery/${skillId}`);
                  }}
                />
              )}
          </Panel>
        </div>
      </div>

      {selectedLockedLesson && (
        <Dialog
          title="Lesson Locked"
          text={selectedLockedLesson.title}
          onClose={() => setSelectedLockedLesson(null)}
          footer={
            <>
              <button type="button" onClick={() => setSelectedLockedLesson(null)} className={btnOutline}>Not now</button>
              {nextRecommended && (
                <button type="button" onClick={() => { setSelectedLockedLesson(null); handleLessonClick(nextRecommended); }} className={btnPrimary}>Go to Recommended</button>
              )}
            </>
          }
        >
          <div className="rounded-xl border border-[#F3D48B] bg-[#FFF8E6] px-4 py-3">
            <p className="text-sm font-semibold text-tuklas-topbar">What to finish first</p>
            <ul className="mt-1.5 space-y-1 text-sm text-slate-700 leading-relaxed list-disc pl-5">
              {selectedLockedLesson.lockReasons?.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          </div>
        </Dialog>
      )}

      {tutorContext && <AITutorPanel isOpen={isTutorOpen} onClose={() => setIsTutorOpen(false)} context={tutorContext} />}

      <MasteryDetailModal isOpen={Boolean(selectedMastery)} onClose={() => setSelectedMastery(null)} mastery={selectedMastery} onRecalculate={handleRecalculateMastery} />
    </div>
  );
}
