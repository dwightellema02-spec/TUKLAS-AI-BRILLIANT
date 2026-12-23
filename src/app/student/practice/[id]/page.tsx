import React, { useState, useEffect, useRef } from "react";
import { AlertCircle, Bot, CheckCircle2, ChevronRight, Lightbulb, RotateCcw } from "lucide-react";
import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import { AITutorPanel } from "@/components/ai/AITutorPanel";
import { StudentInsightCard } from "@/components/insights/StudentInsightCard";
import { CurrentSessionCard } from "@/components/practice/CurrentSessionCard";
import { HintCards } from "@/components/practice/HintCards";
import { Mistake, MistakeAnalyzerCard } from "@/components/practice/MistakeAnalyzerCard";
import { PracticeBar } from "@/components/practice/PracticeBar";
import { PracticeFinish } from "@/components/practice/PracticeFinish";
import { PracticeHistoryCard, PracticeSessionItem, QuestionTypesCard } from "@/components/practice/PracticeSideCards";
import { QuestionRenderer } from "@/components/practice/QuestionRenderer";
import { Outcome, QuestionSteps } from "@/components/practice/QuestionSteps";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/ui/MathText";
import { PageState } from "@/components/ui/PageState";
import { useOpenTutor } from "@/lib/ai/open-tutor";
import { getData } from "@/lib/api/get-data";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";
import { answerText } from "@/lib/practice/answer-text";
import { questionTypeLabel } from "@/lib/practice/question-types";
import { useHints } from "@/lib/practice/use-hints";
import { termText } from "@/lib/curriculum/skill-label";

export interface StudentPracticePageProps {
  practiceSetId: string;
  onNavigate?: (path: string) => void;
}

export default function StudentPracticePage({
  practiceSetId,
  onNavigate,
}: StudentPracticePageProps) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);
  const [sessionInsight, setSessionInsight] = useState<any>(null);

  // What the screen shows beside the question
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});
  const [mistake, setMistake] = useState<Mistake | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [history, setHistory] = useState<PracticeSessionItem[] | null>(null);
  const [mastery, setMastery] = useState<SkillMasteryDTO[]>([]);
  const [term, setTerm] = useState("");
  const [maxHints, setMaxHints] = useState(3);
  const topRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadProgress = () => {
    getData<PracticeSessionItem[]>("/api/student/practice-history").then((rows) => setHistory(rows ?? []));
    getData<SkillMasteryDTO[]>("/api/student/mastery").then((rows) => setMastery(rows ?? []));
  };

  useEffect(() => {
    loadProgress();
    getData<any>("/api/student/learning-path").then((path) => setTerm(termText(path?.curriculum?.term)));
    getData<any>("/api/ai/settings").then((settings) => setMaxHints(settings?.maxHintLevel ?? 3));
    import("@/lib/practice/spot-slip").catch(() => {}); // ready before the first wrong answer
  }, []);

  // Start or resume practice session
  useEffect(() => {
    async function initSession() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/practice/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ practiceSetId }),
        });

        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Failed to start practice activity.");
          setLoading(false);
          return;
        }

        const sess = json.data;
        setSession(sess);
        setStartedAt(Date.now());
        setOutcomes({});
        setMistake(null);

        // Find first uncompleted question
        const questions: any[] = sess.questions || [];
        const firstUncompleted = questions.findIndex((q: any) => !q.completedAt);
        if (firstUncompleted !== -1) {
          setCurrentQuestionIndex(firstUncompleted);
        } else if (questions.length > 0 && sess.status === "COMPLETED") {
          setIsCompleted(true);
          loadReview(sess.id);
        }
      } catch (err: any) {
        setError(err.message || "Network error loading practice.");
      } finally {
        setLoading(false);
      }
    }

    initSession();
  }, [practiceSetId]);

  const loadReview = async (sessId: string) => {
    try {
      const res = await fetch(`/api/practice/${sessId}/review`);
      if (res.ok) {
        const json = await res.json();
        setReviewData(json.data);
      }
    } catch (e) {
      console.error("Failed to load review data", e);
    }
  };

  const currentPQ = session?.questions?.[currentQuestionIndex];
  const currentQuestion = currentPQ?.question;
  const totalQuestions = session?.questions?.length || 0;

  // Handle answer submission
  const handleSubmitAnswer = async () => {
    if (!studentAnswer && studentAnswer !== false && studentAnswer !== 0) {
      return;
    }
    if (!session || !currentQuestion) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/practice/${session.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answer: studentAnswer,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to submit answer.");
        setIsSubmitting(false);
        return;
      }

      setLastResult(json.data);
      showResult(json.data);
    } catch (err: any) {
      setError(err.message || "Failed to submit answer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Marks the question and, after a wrong answer, fills the Mistake Analyzer card. */
  const showResult = (result: any) => {
    const index = currentQuestionIndex;
    if (result.isCorrect || !result.allowRetry) setOutcomes((all) => ({ ...all, [index]: result.isCorrect ? "right" : "missed" }));
    if (result.isCorrect) return setMistake(null);
    const card: Mistake = {
      answer: answerText(currentQuestion, studentAnswer),
      feedback: String(result.feedback ?? "").replace(/^(Not quite|Incorrect)[.!:]?\s*/i, ""),
      attemptNumber: result.attemptNumber,
      maxAttempts: result.maxAttempts,
      canRetry: result.allowRetry,
      explanation: result.explanation,
      expected: result.expectedAnswerDisplay && answerText(currentQuestion, result.expectedAnswerDisplay),
    };
    setMistake(card);
    import("@/lib/practice/spot-slip")
      .then(({ spotSlip }) => {
        const slip = spotSlip(currentQuestion, studentAnswer);
        if (slip) setMistake((now) => (now === card ? { ...card, slip } : now));
      })
      .catch(() => {}); // the card is complete without the name of the mistake
  };

  // Next question
  const handleNextQuestion = () => {
    setLastResult(null);
    setStudentAnswer(null);
    setMistake(null);
    setOutcomes((all) => (all[currentQuestionIndex] ? all : { ...all, [currentQuestionIndex]: "missed" }));

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      handleCompleteSession();
    }
  };

  // Retry current question
  const handleRetry = () => {
    setLastResult(null);
    setStudentAnswer(null);
  };

  // Complete session
  const handleCompleteSession = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/practice/${session.id}/complete`, {
        method: "POST",
      });
      if (res.ok) {
        const json = await res.json();
        setReviewData(json.data);
        setIsCompleted(true);
        loadProgress();

        // Fetch latest learning insight for student
        const token = localStorage.getItem("tuklas_token");
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;
        fetch("/api/student/insights", { headers })
          .then((r) => r.json())
          .then((insJson) => {
            if (insJson.data && insJson.data.length > 0) {
              setSessionInsight(insJson.data[0]);
            }
          })
          .catch(() => {});
      }
    } catch (e) {
      console.error("Failed to complete session", e);
    } finally {
      setLoading(false);
    }
  };

  const leave = () => handleNav(session?.lessonId ? `/student/lessons/${session.lessonId}` : "/student/learning-path");
  const showsQuestion = !loading && !!currentQuestion && !(isCompleted && reviewData);
  const isAnswered = lastResult !== null;
  const isCorrect = lastResult?.isCorrect;

  const help = useHints({ questionId: currentQuestion?.id, lessonId: session?.lessonId, practiceSessionId: session?.id, max: maxHints });
  useOpenTutor(showsQuestion ? () => setIsAITutorOpen(true) : null);

  // Keep the result in view after checking, and the top of the question in view after going on.
  useEffect(() => {
    if (lastResult) resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [lastResult, mistake]);
  useEffect(() => {
    if (currentQuestionIndex > 0 && (topRef.current?.getBoundingClientRect().top ?? 100) < 60) topRef.current?.scrollIntoView({ block: "start" });
  }, [currentQuestionIndex]);

  const title = `Practice: ${String(session?.practiceSet?.title ?? "Practice Set").replace(/^Practice:\s*/i, "")}`;

  if (loading) {
    return (
      <>
        <PracticeBar term={term} place={isCompleted || currentQuestionIndex > 0 ? "NEXT" : "THINK"} />
        <PageState loading title={session ? "Adding up your answers" : "Opening your practice set"} />
      </>
    );
  }

  if (error && !session) {
    return <PageState icon={<AlertCircle />} title="Practice Unavailable" text={error} action={<Button variant="primary" onClick={() => handleNav("/student/learning-path")}>Return to Learning Path</Button>} />;
  }

  if (isCompleted && reviewData) {
    return (
      <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
        <PracticeBar term={term} place="NEXT" noMistake={reviewData.accuracy === 100} />
        <div className="max-w-[1480px] mx-auto grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
          <div className="space-y-5 min-w-0">
            <h1 className="text-xl sm:text-[22px] font-bold text-tuklas-topbar leading-tight">{title}</h1>
            <PracticeFinish review={reviewData} questions={session?.questions ?? []} onReturn={leave} returnLabel={session?.lessonId ? "Return to Lesson" : "Return to Learning Path"}>
              {sessionInsight && (
                <StudentInsightCard
                  insight={sessionInsight}
                  onReviewLesson={(lId) => {
                    if (lId || session?.lessonId) {
                      handleNav(`/student/lessons/${lId || session.lessonId}`);
                    }
                  }}
                  onPracticeAgain={() => {
                    window.location.reload();
                  }}
                />
              )}
            </PracticeFinish>
          </div>
          <div className="space-y-5 min-w-0">
            <PracticeHistoryCard sessions={history} onOpen={(id) => (id === practiceSetId ? window.location.reload() : handleNav(`/student/practice/${id}`))} />
            <QuestionTypesCard />
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return <PageState icon={<Lightbulb />} title="No questions in this practice set yet" text="Your teacher has not added questions to it." action={<Button variant="primary" onClick={leave}>Go back</Button>} />;
  }

  const isEmpty = studentAnswer === null || studentAnswer === undefined || studentAnswer === "";
  const canRetry = isAnswered && lastResult.allowRetry;
  const nextLabel = currentQuestionIndex < totalQuestions - 1 ? "Next Question" : "Finish Practice";
  const marks = Object.values(outcomes);
  const skill = mastery.find((m) => m.skillId === (currentQuestion.skillId ?? session?.skillId)) ?? null;
  const next = (
    <Button variant={canRetry ? "outline" : "primary"} onClick={handleNextQuestion} className={`min-h-[46px] max-sm:flex-1 ${canRetry ? "border-[#B9CBF3]! text-tuklas-primary! max-sm:px-2!" : "px-6! text-base!"}`}>
      <span>{nextLabel}</span>
      <ChevronRight aria-hidden="true" className="w-4 h-4" />
    </Button>
  );

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      <PracticeBar term={term} place={isAnswered ? (isCorrect ? "NEXT" : "MISTAKE") : isEmpty ? "THINK" : "ANSWER"} noMistake={lastResult?.attemptNumber === 1} />

      <div className="max-w-[1480px] mx-auto grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4 min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h1 className="text-xl sm:text-[22px] font-bold text-tuklas-topbar leading-tight">{title}</h1>
              <span className="rounded-full bg-[#DDE9FE] text-tuklas-primary px-3 py-1 text-[13px] font-medium whitespace-nowrap">Adaptive Practice • {LEVEL_NAME[currentQuestion.difficulty as keyof typeof LEVEL_NAME] ?? "Standard Level"}</span>
            </div>
            <div ref={topRef} className="mt-2.5 scroll-mt-[68px] lg:scroll-mt-[96px]">
              <div className="mb-2 flex items-center justify-between gap-4 text-[15px]">
                <span className="font-medium text-slate-600">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
                <button type="button" onClick={leave} className="py-1 text-sm font-medium text-slate-600 hover:text-tuklas-primary hover:underline">Exit Practice</button>
              </div>
              <QuestionSteps total={totalQuestions} current={currentQuestionIndex} outcomes={outcomes} />
            </div>
          </div>

          <section aria-label={`Question ${currentQuestionIndex + 1}`} className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5 space-y-4">
            <h2 className="text-base font-semibold text-tuklas-topbar leading-snug">
              Question {currentQuestionIndex + 1} <span className="text-slate-400">•</span> {questionTypeLabel(currentQuestion.type)} <span className="text-slate-400">•</span> Server-Checked
            </h2>

            <QuestionRenderer
              question={currentQuestion}
              value={studentAnswer}
              onChange={(val) => {
                if (!isAnswered) setStudentAnswer(val);
              }}
              disabled={isAnswered || isSubmitting}
              verdict={isAnswered ? (isCorrect ? "right" : "wrong") : null}
            />

            {error && <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"><AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0" />{error}</p>}

            {/* The line before the tutor link is cut away when the link starts a new row. */}
            <div className="flex flex-wrap items-center gap-x-3.5 xl:max-[1400px]:gap-x-2.5 gap-y-2.5 pt-1 [clip-path:inset(-8px_-8px_-8px_-4px)]">
              {!isAnswered ? (
                <Button variant="primary" onClick={handleSubmitAnswer} disabled={isEmpty || isSubmitting} className="min-h-[46px] px-6! xl:max-[1400px]:px-5! text-base!">{isSubmitting ? "Checking…" : "Check Answer"}</Button>
              ) : canRetry ? (
                <>
                  <Button variant="primary" onClick={handleRetry} className="min-h-[46px] text-base! max-sm:flex-1 max-sm:px-2! max-sm:text-sm!"><RotateCcw aria-hidden="true" className="w-4 h-4" /><span>Try Again ({lastResult.attemptsRemaining} left)</span></Button>
                  {next}
                </>
              ) : (
                next
              )}
              {!isCorrect && !(isAnswered && !canRetry) && (
                <button
                  type="button"
                  onClick={help.ask}
                  disabled={help.loading || help.left === 0}
                  className="min-h-[46px] px-4 xl:max-[1400px]:px-3 rounded-xl border border-[#A9C3F7] bg-[#EAF1FE] text-tuklas-primary text-[15px] xl:max-[1400px]:text-sm font-medium inline-flex items-center gap-2 hover:bg-[#DDE9FE] disabled:border-[#D9E2F5] disabled:bg-[#F5F7FC] disabled:text-slate-500"
                >
                  <Lightbulb aria-hidden="true" className="w-[18px] h-[18px]" />
                  {help.left === 0 ? "All hints shown" : `Need a Hint? (${help.left} of ${help.total} available)`}
                </button>
              )}
              {/* Phones have the same button floating above the menu. */}
              <button
                type="button"
                onClick={() => setIsAITutorOpen(true)}
                className="max-lg:hidden min-h-[46px] relative pl-2.5 inline-flex items-center gap-2 text-[15px] xl:max-[1400px]:text-sm font-medium text-tuklas-primary hover:underline before:absolute before:-left-1.5 before:h-7 before:w-px before:bg-[#D9E2F5]"
              >
                <Bot aria-hidden="true" className="w-5 h-5" />
                Ask Tuklas AI Tutor
              </button>
            </div>

            <div ref={resultRef} className="scroll-mt-24 scroll-mb-36 lg:scroll-mb-6 space-y-4 empty:hidden">
              {isAnswered && isCorrect && (
                <section role="status" className="rounded-xl border border-[#A6E0B8] bg-[#EFFBF3] p-4 sm:px-5">
                  <h3 className="flex items-center gap-2.5 text-base font-semibold text-tuklas-topbar"><CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#16A34A]" />Correct!</h3>
                  <div className="mt-1.5 space-y-1.5 text-[15px]">
                    <MathText content={String(lastResult.feedback ?? "").replace(/^Correct[.!:]?\s*/i, "")} />
                    {lastResult.explanation && <div><strong className="font-semibold text-tuklas-topbar">Explanation:</strong> <MathText content={lastResult.explanation} /></div>}
                  </div>
                </section>
              )}
              {mistake && <MistakeAnalyzerCard mistake={mistake} retrying={!isAnswered} />}
            </div>
            <HintCards hints={help.hints} loading={help.loading} error={help.error} />
          </section>
        </div>

        <div className="space-y-5 min-w-0">
          <CurrentSessionCard right={marks.filter((m) => m === "right").length} finished={marks.length} since={startedAt} mastery={skill} />
          <PracticeHistoryCard sessions={history && history.filter((h) => h.id !== session.id)} />
          <QuestionTypesCard />
        </div>
      </div>

      <AITutorPanel
        isOpen={isAITutorOpen}
        onClose={() => setIsAITutorOpen(false)}
        context={{
          lessonId: session?.lessonId,
          questionId: currentQuestion?.id,
          questionPrompt: currentQuestion?.prompt,
          practiceSessionId: session?.id,
          studentAnswer: studentAnswer,
          hasFailedAttempt: isAnswered && !isCorrect,
        }}
      />
    </div>
  );
}
