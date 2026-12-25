import React, { ReactNode, useState } from "react";
import { Award, BookOpen, Eye, Sparkles } from "lucide-react";
import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import { AnswerReview } from "@/components/practice/AnswerReview";
import { Button } from "@/components/ui/Button";
import { answerText } from "@/lib/practice/answer-text";
import { questionTypeLabel } from "@/lib/practice/question-types";

function ScoreTile({ name, value, tone = "text-tuklas-topbar" }: { name: string; value: ReactNode; tone?: string }) {
  return (
    <div className="rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-3 py-3 text-center">
      <dt className="text-[13px] text-slate-600">{name}</dt>
      <dd className={`text-2xl font-extrabold ${tone}`}>{value}</dd>
    </div>
  );
}

/** What the learner sees after the last question: the score, what to do next, and every answer with its explanation. */
export function PracticeFinish({ review, questions, onReturn, returnLabel, children }: { review: any; questions: any[]; onReturn: () => void; returnLabel: string; children?: ReactNode }) {
  const [showReview, setShowReview] = useState(false);
  const good = review.accuracy >= 75;
  const Icon = good ? Award : Sparkles;
  return (
    <>
      <section className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-4 py-6 sm:p-8 text-center">
        <span aria-hidden="true" className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${good ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEF3C7] text-[#B45309]"}`}><Icon className="w-8 h-8" /></span>
        <h2 className="mt-3 text-2xl sm:text-[28px] font-extrabold text-tuklas-topbar leading-tight">Practice Complete!</h2>
        <p className="mt-1.5 text-[15px] text-slate-600">{good ? "Well done. Your answers are saved, and they decide your next step." : "Good effort. Your answers are saved, and they decide what you practice next."}</p>
        <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
          <ScoreTile name="Score" value={`${review.score}%`} />
          <ScoreTile name="Accuracy" value={`${review.accuracy}%`} tone="text-tuklas-primary" />
          <ScoreTile name="Correct" value={review.correctAnswers} tone="text-[#15803D]" />
          <ScoreTile name="Questions" value={review.totalQuestions} />
        </dl>
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <Button variant="primary" onClick={onReturn} className="min-h-[46px] px-6!"><BookOpen aria-hidden="true" className="w-4 h-4" /><span>{returnLabel}</span></Button>
          <Button variant="outline" onClick={() => setShowReview((v) => !v)} aria-expanded={showReview} className="min-h-[46px] border-[#B9CBF3]! text-tuklas-primary!"><Eye aria-hidden="true" className="w-4 h-4" /><span>{showReview ? "Hide Answer Review" : "Review All Answers"}</span></Button>
        </div>
      </section>

      {children}

      {showReview && (
        <AnswerReview
          title="Detailed Question Review"
          answers={(review.questions ?? []).map((item: any, i: number) => {
            const question = questions.find((q) => q.question?.id === item.questionId)?.question ?? item;
            return {
              id: item.questionId || String(i),
              detail: `${questionTypeLabel(item.type)} • ${LEVEL_NAME[item.difficulty as keyof typeof LEVEL_NAME] ?? item.difficulty}`,
              prompt: item.prompt,
              isCorrect: item.isCorrect,
              yours: answerText(question, item.latestAttempt?.answer),
              correct: answerText(question, item.expectedAnswerDisplay),
              explanation: item.explanation,
            };
          })}
        />
      )}
    </>
  );
}
