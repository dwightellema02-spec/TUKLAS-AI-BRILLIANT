import React, { useState } from "react";
import { ArrowRight, BarChart3, ChevronDown, Goal, Play } from "lucide-react";
import type { ContinueLearningDTO, RmaStudentFocusDTO } from "@/lib/dashboard/student-dashboard-types";

/**
 * "Where You Start": the next lesson, and (Phase 52) the starting point set from the class's Rapid Mathematics Assessment
 * (RMA) results. It never shows the learner's classification or score: only a short, encouraging note and the topics to start with.
 */
export function RmaStartingPointCard({
  data,
  continueData,
  onContinue,
  onOpenLesson,
}: {
  data: RmaStudentFocusDTO | null;
  continueData: ContinueLearningDTO;
  onContinue: () => void;
  onOpenLesson: (lessonId: string) => void;
}) {
  const [allTopics, setAllTopics] = useState(false);
  const done = continueData.state === "COMPLETED";
  const note = done
    ? "You have finished every lesson that is open. You can go back and review any of them."
    : continueData.state === "IN_PROGRESS"
    ? "Pick up where you stopped in your lesson."
    : "Start with your first lesson. Your path adjusts as you learn and practice.";
  const topics = data?.topics ?? [];

  return (
    <section className="@container bg-white rounded-2xl border border-[#D9E2F5] shadow-card overflow-hidden h-full flex flex-col" aria-labelledby="where-you-start">
      <h2 id="where-you-start" className="flex items-center gap-2.5 px-4 sm:px-5 pt-4 lg:pt-3 pb-3 lg:pb-2.5 text-[17px] sm:text-lg font-bold text-tuklas-topbar">
        <Goal aria-hidden="true" className="w-[22px] h-[22px] shrink-0" />
        <span>Where You Start{data && <span className="lg:hidden"> (RMA Phase 52)</span>}</span>
      </h2>
      <div className="flex-1 bg-gradient-to-br from-white to-[#F1F5FF] border-t border-[#E6ECFA] px-4 sm:px-5 py-4 lg:py-3 grid grid-cols-1 @3xl:grid-cols-[minmax(0,1fr)_auto] gap-x-0 gap-y-3 items-center">
        <div className="contents" data-testid={data ? "rma-starting-point" : undefined}>
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <img src="/images/where-you-start-clipboard.png" alt="" aria-hidden="true" className="w-[84px] @lg:w-[112px] @3xl:w-[150px] h-auto shrink-0 object-contain" />
            <div className="min-w-0 space-y-1.5">
              {data && (
                <span className="hidden lg:inline-flex items-center gap-2 bg-tuklas-navy-btn text-white text-[15px] font-semibold rounded-lg px-4 py-1.5">
                  <BarChart3 aria-hidden="true" className="w-4 h-4" />
                  RMA Phase 52
                </span>
              )}
              <p className="text-[15px] sm:text-base font-semibold text-tuklas-topbar leading-snug">{data ? "Your starting point is set! Let's begin your learning journey." : note}</p>
              {data && <p className="text-[13px] text-slate-600 leading-snug" data-testid="rma-starting-message">{data.message}</p>}
            </div>
          </div>
          {topics.length > 0 && (
            <div className="@3xl:col-span-2 @3xl:row-start-2 rounded-xl border border-[#D9E2F5] bg-white px-3.5 py-2.5 min-w-0">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-slate-700">Topics to start with</p>
                {topics.length > 1 && (
                  <button type="button" onClick={() => setAllTopics((v) => !v)} aria-expanded={allTopics} className="text-xs font-semibold text-tuklas-accent-blue hover:underline inline-flex items-center gap-1 py-1 -my-1">
                    {allTopics ? "Show less" : `${topics.length - 1} more`}
                    <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform ${allTopics ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>
              <ul className="mt-1 space-y-1.5">
                {(allTopics ? topics : topics.slice(0, 1)).map((t) => (
                  <li key={t.competencyId} className="text-xs text-slate-700 leading-snug @lg:flex @lg:items-center @lg:justify-between @lg:gap-4" data-testid="rma-topic">
                    <span className="min-w-0">
                      <span className="font-bold">{t.code}</span> {t.statement}
                    </span>
                    {t.lessons.length > 0 && (
                      <button type="button" onClick={() => onOpenLesson(t.lessons[0].id)} className="flex w-fit items-center gap-1 text-tuklas-primary font-semibold hover:underline py-1 text-left @lg:max-w-[45%] shrink-0">
                        <span className="min-w-0 @lg:truncate" title={t.lessons[0].title}>Open: {t.lessons[0].title}</span> <ArrowRight aria-hidden="true" className="w-3 h-3 shrink-0" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="@3xl:col-start-2 @3xl:row-start-1 @3xl:border-l border-[#B9CBF3] @3xl:pl-6 @3xl:ml-6 @3xl:py-2 min-w-0 flex flex-col @lg:flex-row @3xl:flex-col items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            onClick={onContinue}
            className="w-full @lg:w-auto @3xl:w-full h-11 @3xl:h-12 px-6 rounded-lg lg:rounded-full bg-tuklas-primary lg:bg-tuklas-navy-btn hover:bg-tuklas-topbar text-white text-[15px] font-semibold flex items-center justify-center gap-2.5 whitespace-nowrap shadow-sm shrink-0"
          >
            <Play aria-hidden="true" className="hidden lg:block w-4 h-4 fill-current" />
            {done ? "Review Lessons" : "Continue Learning"}
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </button>
          <p className="text-xs text-slate-600 text-center @lg:text-left @3xl:text-center @3xl:max-w-[250px] leading-snug min-w-0">
            <span className="font-semibold text-slate-800 line-clamp-2" title={continueData.title}>{continueData.title}</span>
            {continueData.state === "IN_PROGRESS" && (
              <span className="block">
                Step {continueData.currentSectionIndex + 1} of {continueData.totalSections} • {continueData.progressPercentage}% done
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
