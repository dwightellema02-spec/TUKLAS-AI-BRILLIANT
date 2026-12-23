import React, { ReactNode, useState } from "react";
import { Award, BookOpen, Check, Eye, Sparkles, X } from "lucide-react";
import { LEVEL_NAME } from "@/components/adaptive/AdaptiveRecommendationCard";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/ui/MathText";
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
        <section className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5">
          <h2 className="text-lg font-bold text-tuklas-topbar">Detailed Question Review</h2>
          <ol className="mt-1 divide-y divide-[#E8EEFB]">
            {(review.questions ?? []).map((item: any, idx: number) => {
              const question = questions.find((q) => q.question?.id === item.questionId)?.question ?? item;
              return (
                <li key={item.questionId || idx} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-600"><strong className="font-semibold text-tuklas-topbar">Question {idx + 1}</strong> • {questionTypeLabel(item.type)} • {LEVEL_NAME[item.difficulty as keyof typeof LEVEL_NAME] ?? item.difficulty}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${item.isCorrect ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>
                      {item.isCorrect ? <Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} /> : <X aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} />}
                      {item.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                  <div className="mt-2 text-base"><MathText content={item.prompt} className="text-tuklas-topbar" /></div>
                  <dl className="mt-3 grid sm:grid-cols-2 gap-2.5 text-[15px]">
                    <div className="rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] px-3.5 py-2.5">
                      <dt className="text-[13px] text-slate-600">Your answer</dt>
                      <dd className="font-medium"><MathText content={answerText(question, item.latestAttempt?.answer)} className="text-tuklas-topbar" /></dd>
                    </div>
                    <div className="rounded-xl border border-[#BBE7CA] bg-[#F0FBF4] px-3.5 py-2.5">
                      <dt className="text-[13px] text-[#1F7A43]">Correct answer</dt>
                      <dd className="font-medium"><MathText content={answerText(question, item.expectedAnswerDisplay)} className="text-tuklas-topbar" /></dd>
                    </div>
                  </dl>
                  {item.explanation && <div className="mt-2.5 text-[15px]"><strong className="font-semibold text-tuklas-topbar">Explanation:</strong> <MathText content={item.explanation} /></div>}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </>
  );
}
