import React, { useState, useEffect, ReactNode } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { Button } from "@/components/ui/Button";
import { PageState } from "@/components/ui/PageState";
import { ArrowRight, Award, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, List, Lock } from "lucide-react";
import { ContentBlockRenderer, LessonContentBlockData } from "@/components/lesson/ContentBlockRenderer";
import { LessonBar } from "@/components/lesson/LessonBar";
import { LessonOutline } from "@/components/lesson/LessonOutline";
import { AITutorPanel } from "@/components/ai/AITutorPanel";
import { YouTubeVideo } from "@/components/video/YouTubeVideo";
import { useOpenTutor } from "@/lib/ai/open-tutor";
import { lessonDay, shortLessonTitle } from "@/lib/lessons/lesson-title";
import { isQuestion, sectionType } from "@/lib/lessons/section-types";

export interface StudentLessonPageProps {
  lessonId: string;
  onNavigate?: (path: string) => void;
}

const CARD = "bg-white rounded-2xl border border-[#D9E2F5] shadow-card min-w-0";

/** The question to show under a section that is not a question itself: the next one, else the first one still open, else the last. */
function questionAfter(blocks: LessonContentBlockData[], active: number, attempts: Record<string, any>): number {
  const all = blocks.map((b, i) => (isQuestion(b.type) ? i : -1)).filter((i) => i >= 0);
  return all.find((i) => i > active) ?? all.find((i) => !attempts[blocks[i].id]?.isCorrect) ?? all[all.length - 1] ?? -1;
}

/** The words of a question section, to show the tutor which question a hint is for. */
function questionText(block: LessonContentBlockData): string {
  try { return JSON.parse(block.metadata || "{}").question || block.content; } catch { return block.content; }
}

/** Keeps the question that was picked while the learner stays on a section, so the feedback on an answer stays in view. */
function Kept({ pick, children }: { key?: React.Key; pick: () => number; children: (index: number) => ReactNode }) {
  const [index] = useState(pick);
  return <>{children(index)}</>;
}

export default function StudentLessonPage({ lessonId, onNavigate }: StudentLessonPageProps) {
  const { user } = useAuth();
  const [lesson, setLesson] = useState<any>(null);
  const [access, setAccess] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lesson Engine State
  const [activeSectionIndex, setActiveSectionIndex] = useState<number>(0);
  const [completedBlockIds, setCompletedBlockIds] = useState<string[]>([]);
  const [attemptsMap, setAttemptsMap] = useState<Record<string, any>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showOutline, setShowOutline] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"step" | "scroll">("step");
  const [isAITutorOpen, setIsAITutorOpen] = useState<boolean>(false);
  const [tutorRequest, setTutorRequest] = useState<{ id: number; ask?: string } | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  useEffect(() => {
    async function initLesson() {
      setLoading(true);
      try {
        // 1. Verify access & prerequisite satisfaction
        const accessRes = await fetch(`/api/student/lessons/${lessonId}/access`);
        const accessJson = await accessRes.json();

        if (!accessRes.ok || !accessJson.data?.allowed) {
          setAccess(accessJson.data || { allowed: false, reason: "Lesson is locked by prerequisites." });
          setLoading(false);
          return;
        }
        setAccess(accessJson.data);

        // 2. Load published lesson content
        const lessonRes = await fetch(`/api/lessons/${lessonId}`);
        const lessonJson = await lessonRes.json();
        if (!lessonRes.ok) {
          setError(lessonJson.error || "Failed to load lesson.");
          setLoading(false);
          return;
        }
        setLesson(lessonJson.data);

        // 3. Load or restore student lesson session (Resume Engine)
        const sessionRes = await fetch(`/api/student/lessons/${lessonId}/session`);
        if (sessionRes.ok) {
          const sessionJson = await sessionRes.json();
          const sess = sessionJson.data?.session;
          const attempts = sessionJson.data?.attempts || [];

          if (sess) {
            const restoredIndex = sess.currentSectionIndex || 0;
            const blocks = lessonJson.data?.contentBlocks || [];
            setActiveSectionIndex(Math.min(restoredIndex, Math.max(0, blocks.length - 1)));
            setCompletedBlockIds(sess.completedBlockIds || []);
            if (sess.completedAt) {
              setIsCompleted(true);
            }
          }

          // Build attempts dictionary
          const attMap: Record<string, any> = {};
          attempts.forEach((a: any) => {
            if (!attMap[a.blockId] || attMap[a.blockId].createdAt < a.createdAt) {
              attMap[a.blockId] = a;
            }
          });
          setAttemptsMap(attMap);
        }

        // 4. Mark START on progress record if first load
        fetch("/api/student/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lessonId, action: "START" }),
        }).catch(console.warn);
      } catch (err) {
        setError("Network error loading lesson experience.");
      } finally {
        setLoading(false);
      }
    }

    initLesson();
  }, [lessonId]);

  // Sync session state to server
  const syncSession = async (newIndex: number, newCompletedIds: string[], completeFlag = false) => {
    try {
      await fetch(`/api/student/lessons/${lessonId}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentSectionIndex: newIndex,
          completedBlockIds: newCompletedIds,
          isCompleted: completeFlag,
        }),
      });
    } catch (e) {
      console.warn("Session sync error:", e);
    }
  };

  // Section completion handler
  const markBlockComplete = (blockId: string) => {
    if (!completedBlockIds.includes(blockId)) {
      const updated = [...completedBlockIds, blockId];
      setCompletedBlockIds(updated);
      syncSession(activeSectionIndex, updated);
    }
  };

  // Answers are graded by the server; the browser never holds the answer key.
  const handleSubmitAnswer = async (blockId: string, answer: string) => {
    const res = await fetch(`/api/student/lessons/${lessonId}/checkpoint`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blockId, answer }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.grading) {
      throw new Error(json.error || "Could not check your answer. Please try again.");
    }
    const { isCorrect, feedback, correctAnswer } = json.grading as { isCorrect: boolean; feedback: string; correctAnswer?: string };
    setAttemptsMap((prev) => ({ ...prev, [blockId]: { answer, isCorrect, feedback } }));
    const updated = completedBlockIds.includes(blockId) ? completedBlockIds : [...completedBlockIds, blockId];
    setCompletedBlockIds(updated);
    syncSession(activeSectionIndex, updated);
    return { isCorrect, feedback, correctAnswer };
  };

  // Navigation handlers
  const blocks: LessonContentBlockData[] = lesson?.contentBlocks || [];
  const currentBlock = blocks[activeSectionIndex];
  const totalBlocks = blocks.length;

  const handleNextSection = () => {
    if (activeSectionIndex < totalBlocks - 1) {
      // Mark current block as completed if not already
      if (currentBlock && !completedBlockIds.includes(currentBlock.id)) {
        markBlockComplete(currentBlock.id);
      }
      const nextIndex = activeSectionIndex + 1;
      setActiveSectionIndex(nextIndex);
      syncSession(nextIndex, completedBlockIds);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // Last section reached
      handleCompleteLesson();
    }
  };

  const handlePrevSection = () => {
    if (activeSectionIndex > 0) {
      const prevIndex = activeSectionIndex - 1;
      setActiveSectionIndex(prevIndex);
      syncSession(prevIndex, completedBlockIds);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleJumpToSection = (index: number) => {
    setActiveSectionIndex(index);
    syncSession(index, completedBlockIds);
    setShowOutline(false);
    if (viewMode === "scroll") document.getElementById(`section-${index}`)?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [completeError, setCompleteError] = useState<string | null>(null);

  const handleCompleteLesson = async () => {
    setCompleteError(null);
    try {
      const res = await fetch(`/api/student/lessons/${lessonId}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentSectionIndex: activeSectionIndex, completedBlockIds, isCompleted: true }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 409 && Array.isArray(json.missingBlockIds)) {
        // Send the student to the first question they still have to answer correctly.
        const idx = blocks.findIndex((b) => json.missingBlockIds.includes(b.id));
        setCompleteError(json.error || "Some questions still need a correct answer.");
        if (idx >= 0) setActiveSectionIndex(idx);
        return;
      }
      if (!res.ok) {
        setCompleteError(json.error || "Could not complete the lesson. Please try again.");
        return;
      }
      setCompletedBlockIds(blocks.map((b) => b.id));
      setIsCompleted(true);
    } catch {
      setCompleteError("Network error. Please try again.");
    }
  };

  // Progress metrics
  const completedCount = completedBlockIds.length;
  const progressPercent = totalBlocks > 0 ? Math.min(100, Math.round((completedCount / totalBlocks) * 100)) : 0;

  /** Opens the tutor: beside the lesson on a wide screen, over it on a smaller one. `ask` is sent for the learner. */
  const openTutor = (ask?: string) => {
    setIsAITutorOpen(true);
    setTutorRequest({ id: Date.now(), ask });
  };
  useOpenTutor(lesson && !loading && !error ? () => openTutor() : null);

  if (loading) {
    return <PageState loading title="Opening your lesson" text="Getting the sections and the place where you stopped." />;
  }

  // Gated: Locked lesson
  if (access && !access.allowed) {
    return (
      <PageState
        icon={<Lock />}
        title="Lesson Locked"
        text={access.reason || "Complete the required previous lesson and prerequisite skills first before advancing."}
        action={
          <>
            <Button variant="primary" onClick={() => handleNav("/student/learning-path")}>View Learning Path Roadmap</Button>
            <Button variant="ghost" onClick={() => handleNav("/student")}>Return to Dashboard</Button>
          </>
        }
      />
    );
  }

  if (error || !lesson) {
    return (
      <PageState
        icon={<BookOpen />}
        title="Lesson Unavailable"
        text={error || "This lesson has not been published yet or is undergoing curriculum review."}
        action={<Button variant="primary" onClick={() => handleNav("/student/learning-path")}>Return to Learning Path</Button>}
      />
    );
  }

  const lessonNumber: number | undefined = access?.node?.sequenceOrder;
  const heading = `${lessonNumber ? `Lesson ${lessonNumber}: ` : ""}${shortLessonTitle(lesson.title)}`;
  const unit = [lesson.unit?.term?.termNumber && `Term ${lesson.unit.term.termNumber}`, lesson.unit?.sequenceOrder && `Unit ${lesson.unit.sequenceOrder}`].filter(Boolean).join(", ");
  const kind = sectionType(currentBlock?.type ?? "");
  const lastSection = activeSectionIndex >= totalBlocks - 1;

  const quizNumbers = new Map(blocks.filter((b) => isQuestion(b.type)).map((b, i) => [b.id, i + 1]));
  const renderBlock = (block: LessonContentBlockData) => (
    <ContentBlockRenderer
      key={block.id}
      block={block}
      isCompleted={completedBlockIds.includes(block.id)}
      onComplete={() => markBlockComplete(block.id)}
      onSubmitAnswer={handleSubmitAnswer}
      previousAttempt={attemptsMap[block.id]}
      onNavigate={handleNav}
      quizNumber={quizNumbers.get(block.id)}
      onAskHint={() => openTutor(`Can you give me a hint for this question? ${questionText(block)}`)}
    />
  );

  // The lesson's video (left out when the open section already plays the same video)
  const attachedVideo = lesson?.resources?.find((r: any) => r.type === "YOUTUBE") || (lesson?.videoUrl ? { youtubeId: lesson.videoUrl, title: lesson.title, url: lesson.videoUrl } : null);
  const playsHere = viewMode === "step" && currentBlock?.type === "VIDEO" && !!attachedVideo?.youtubeId && `${currentBlock.metadata ?? ""}${currentBlock.content}`.includes(attachedVideo.youtubeId);
  const videoCard = attachedVideo && !playsHere && (
    <YouTubeVideo
      videoId={attachedVideo.youtubeId}
      url={attachedVideo.url}
      title={attachedVideo.title || `${lesson.title} - Math Isip Video`}
      heading={`${attachedVideo.channelName || "Math Isip"} Video${lessonNumber ? ` • Lesson ${lessonNumber}` : ""}`}
      channelName={attachedVideo.channelName || undefined}
      description={attachedVideo.notes}
      onVideoOpened={() => {
        fetch(`/api/student/lessons/${lessonId}/video-event`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoId: attachedVideo.youtubeId || attachedVideo.url }),
        }).catch(console.warn);
      }}
    />
  );

  const doneTag = (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] whitespace-nowrap">
      <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
      Completed
    </span>
  );

  // The open section, with the buttons that move through the lesson
  const sectionCard = currentBlock ? (
    <section className={`${CARD} flex flex-col`} aria-label={`Section ${activeSectionIndex + 1} of ${totalBlocks}`}>
      <div className="flex-1 p-4 sm:p-6">{renderBlock(currentBlock)}</div>
      <div className="border-t border-[#E8EEFB] px-4 sm:px-6 py-3.5 space-y-3">
        {completeError && <p role="alert" className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">{completeError}</p>}
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" disabled={activeSectionIndex === 0} onClick={handlePrevSection} className="min-h-[44px]">
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>
          {lastSection ? (
            <Button variant="primary" onClick={handleCompleteLesson} className="min-h-[44px] px-5! font-semibold!">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? "Finish & Return" : "Complete Lesson"}</span>
            </Button>
          ) : (
            <Button variant="primary" onClick={handleNextSection} className="min-h-[44px] px-5! font-semibold!">
              <span>Next Section</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </section>
  ) : (
    <p className={`${CARD} p-10 text-center text-[15px] text-slate-500`}>No sections in this lesson.</p>
  );

  const finishedCard = isCompleted && (
    <section className={`${CARD} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4`}>
      <div className="flex items-center gap-4 min-w-0">
        <span aria-hidden="true" className="w-14 h-14 rounded-full bg-tuklas-badge-amber-bg text-[#B45309] flex items-center justify-center shrink-0"><Award className="w-8 h-8" /></span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-tuklas-topbar">Lesson Completed!</h2>
          <p className="text-[15px] text-slate-600">You have finished every section and checkpoint of this lesson.</p>
        </div>
      </div>
      <Button variant="primary" onClick={() => handleNav("/student/learning-path")} className="min-h-[44px] px-5! font-semibold!">
        <span>Continue Learning Path</span>
        <ArrowRight className="w-4 h-4" />
      </Button>
    </section>
  );

  const twoCards = "grid gap-5 @3xl:grid-cols-2";
  const viewButton = (mode: "step" | "scroll", label: string) => (
    <button
      type="button"
      onClick={() => setViewMode(mode)}
      aria-pressed={viewMode === mode}
      className={`h-8 px-3 rounded-md text-sm font-semibold whitespace-nowrap ${viewMode === mode ? "bg-white text-tuklas-primary shadow-sm" : "text-slate-600 hover:text-tuklas-topbar"}`}
    >
      {label}
    </button>
  );

  return (
    <>
      <LessonBar
        place={[unit, heading].filter(Boolean).join(" • ")}
        sections={blocks}
        active={activeSectionIndex}
        done={completedBlockIds}
        onBack={() => handleNav("/student/learning-path")}
        onJump={handleJumpToSection}
      />

      <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
        <div className="max-w-[1480px] mx-auto grid gap-5 xl:gap-6 xl:grid-cols-[minmax(0,1fr)_clamp(330px,32.5%,470px)] items-start">
          <div className="@container min-w-0 space-y-5">
            {/* Lesson title, place in the lesson and view */}
            <section className={`${CARD} p-4 sm:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
                <p className="bg-[#DDE9FE] text-tuklas-topbar text-[13px] font-semibold rounded-full px-2.5 py-1">DepEd MATATAG • {lessonDay(lesson.title) ?? "Grade 7 Mathematics"}</p>
                <div className="flex items-center gap-1.5">
                  <div role="group" aria-label="How to show the lesson" className="hidden sm:flex p-1 rounded-lg bg-[#EAF0FC]">
                    {viewButton("step", "Step-by-Step")}
                    {viewButton("scroll", "Full View")}
                  </div>
                  <button type="button" onClick={() => setShowOutline(true)} className="inline-flex items-center gap-1.5 h-10 px-2.5 rounded-lg border border-[#B9CBF3] text-sm font-semibold text-tuklas-primary hover:bg-[#F5F8FF]">
                    <List aria-hidden="true" className="w-4 h-4" />
                    <span className="max-sm:sr-only">Outline</span>
                    <span className="font-medium text-slate-500">({activeSectionIndex + 1}/{totalBlocks})</span>
                  </button>
                </div>
              </div>
              <h1 className="mt-3 text-[25px] sm:text-[32px] font-bold text-tuklas-topbar leading-tight">{heading}</h1>
              {currentBlock && viewMode === "step" && (
                <div className="mt-3.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-lg sm:text-xl font-bold text-tuklas-topbar">Section {activeSectionIndex + 1}: {kind.name}</p>
                    {completedBlockIds.includes(currentBlock.id) && doneTag}
                  </div>
                  {kind.guide && <p className="mt-0.5 text-[15px] sm:text-base text-slate-600">{kind.guide}</p>}
                </div>
              )}
              <div className="mt-4 flex items-center gap-3">
                <div role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent} className="flex-1 h-2 rounded-full bg-[#E3E9F6] overflow-hidden">
                  <div className="h-full rounded-full bg-tuklas-primary transition-[width] duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
                <span className="text-sm font-semibold text-tuklas-topbar tabular-nums">{progressPercent}% done</span>
              </div>
            </section>

            {viewMode === "step" ? (
              currentBlock && isQuestion(currentBlock.type) ? (
                <>
                  <div className={videoCard ? twoCards : ""}>
                    {sectionCard}
                    {videoCard}
                  </div>
                  {finishedCard}
                </>
              ) : (
                <>
                  {sectionCard}
                  {finishedCard}
                  {(videoCard || quizNumbers.size > 0) && (
                    <div className={videoCard && quizNumbers.size > 0 ? twoCards : ""}>
                      {videoCard}
                      {quizNumbers.size > 0 && (
                        <Kept key={activeSectionIndex} pick={() => questionAfter(blocks, activeSectionIndex, attemptsMap)}>
                          {(i) => <section className={`${CARD} p-4 ${videoCard ? "sm:p-5" : "sm:p-6"}`}>{renderBlock(blocks[i])}</section>}
                        </Kept>
                      )}
                    </div>
                  )}
                </>
              )
            ) : (
              /* Every section on one page */
              <>
                {videoCard}
                {blocks.map((block, idx) => (
                  <section key={block.id} id={`section-${idx}`} className={`${CARD} scroll-mt-[72px] lg:scroll-mt-[104px]`}>
                    <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#E8EEFB]">
                      <p className="text-[15px] font-semibold text-slate-600">Section {idx + 1}: {sectionType(block.type).name}</p>
                      {completedBlockIds.includes(block.id) && doneTag}
                    </div>
                    <div className="p-4 sm:p-6">{renderBlock(block)}</div>
                  </section>
                ))}
                <section className={`${CARD} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4`}>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-tuklas-topbar">Finished All Sections?</h2>
                    <p className="text-[15px] text-slate-600">Record your progress and advance in your learning path.</p>
                    {completeError && <p role="alert" className="mt-2 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">{completeError}</p>}
                  </div>
                  <Button variant="primary" onClick={handleCompleteLesson} className="min-h-[44px] px-5! font-semibold!">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Lesson Complete</span>
                  </Button>
                </section>
                {finishedCard}
              </>
            )}
          </div>

          {/* AI tutor: beside the lesson on a wide screen; on a smaller one it opens over the page */}
          <div className="max-xl:contents xl:sticky xl:top-[108px] xl:h-[calc(100vh-132px)] xl:min-h-[480px]">
            <AITutorPanel
              docked
              isOpen={isAITutorOpen}
              onClose={() => setIsAITutorOpen(false)}
              request={tutorRequest}
              context={{
                lessonId: lesson.id,
                lessonTitle: lesson.title,
                skillId: lesson.skills?.[0]?.skill?.id,
                skillTitle: lesson.skills?.[0]?.skill?.title,
              }}
              initialHelpLevel="CONCEPT_EXPLANATION"
            />
          </div>
        </div>
      </div>

      {showOutline && (
        <LessonOutline
          sections={blocks}
          active={activeSectionIndex}
          done={completedBlockIds}
          answered={Object.keys(attemptsMap).length}
          onJump={handleJumpToSection}
          onClose={() => setShowOutline(false)}
        />
      )}
    </>
  );
}
