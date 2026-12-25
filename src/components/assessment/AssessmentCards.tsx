import React, { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { daysUntil } from "@/lib/dashboard/day-streak";
import { assessmentTypeLabel, isTakenOnce } from "@/lib/assessment/type-label";

export interface AssessmentRow {
  id: string;
  title: string;
  description?: string;
  type: string;
  authorName?: string;
  itemCount: number;
  totalPoints: number;
  timeLimitMinutes?: number;
  dueDate?: string;
  progress: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  attemptId?: string;
  scorePercent?: number;
  isPassed?: boolean;
  canStart: boolean;
  answersHidden: boolean;
}

/** The part of a finished attempt that the list shows. */
export interface AttemptSummary {
  id: string;
  score: number;
  maxScore: number;
  submittedAt: string;
  timeTakenMs: number;
}

const TONE = {
  red: ["bg-[#FDE2E1] text-[#B42318]", "bg-[#D92D20]"],
  blue: ["bg-[#DDE9FE] text-tuklas-primary", "bg-tuklas-accent-blue"],
  green: ["bg-[#DCFCE7] text-[#15803D]", "bg-[#16A34A]"],
} as const;

export function StatusPill({ tone, children }: { tone: keyof typeof TONE; children: ReactNode }) {
  const [pill, dot] = TONE[tone];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-[13px] sm:text-sm font-medium ${pill}`}>
      <span aria-hidden="true" className={`w-2 h-2 rounded-full ${dot}`} />
      {children}
    </span>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const fullDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** "Due: Oct 15, 2026 (2 days left)" */
function dueLine(iso: string) {
  const days = daysUntil(iso);
  if (days < 0) return `Was due ${fullDate(iso)}`;
  return `Due: ${fullDate(iso)} (${days === 0 ? "today" : days === 1 ? "tomorrow" : `${days} days left`})`;
}

const card = "bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-4 py-4 sm:px-[18px] flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-3.5";
const title = "mt-2 text-[17px] sm:text-lg font-semibold text-tuklas-topbar leading-snug";
const line = "text-sm sm:text-[15px] text-slate-600 leading-relaxed";

/** An assessment that still has to be taken or finished. */
export function AssignedAssessment({ row, onOpen }: { row: AssessmentRow; onOpen: () => void }) {
  const started = row.progress === "IN_PROGRESS";
  const late = !!row.dueDate && daysUntil(row.dueDate) < 0;
  return (
    <li data-testid="assessment-row" className={card}>
      <div className="min-w-0 flex-1">
        <StatusPill tone={started ? "blue" : "red"}>{started ? "In Progress" : "Active"} • {assessmentTypeLabel(row.type)}</StatusPill>
        <h3 className={title}>{row.title}</h3>
        {row.authorName && <p className={line}>Assigned by {row.authorName}</p>}
        <p className={line}>{plural(row.itemCount, "Question")} • {row.timeLimitMinutes ? plural(row.timeLimitMinutes, "Minute") : "No time limit"} • {plural(row.totalPoints, "Point")}</p>
        {row.dueDate && <p className={`${line} ${late ? "text-[#B42318]!" : ""}`}>{dueLine(row.dueDate)}</p>}
        {(row.description || isTakenOnce(row.type)) && (
          <p className={`mt-1.5 ${line}`}>{[row.description, isTakenOnce(row.type) && "You can take this test only once, without the AI tutor."].filter(Boolean).join(" ")}</p>
        )}
      </div>
      <Button variant="primary" data-testid="open-assessment" onClick={onOpen} className="min-h-[44px] px-4! sm:text-base! shrink-0">
        <span>{started ? "Continue Assessment" : "Start Assessment"}</span>
        <ArrowRight aria-hidden="true" className="w-[18px] h-[18px]" />
      </Button>
    </li>
  );
}

/** A finished assessment with its score. Quizzes can be taken again; a pre-test or post-test cannot. */
export function CompletedAssessment({ row, attempt, onOpen, onResult }: { row: AssessmentRow; attempt?: AttemptSummary; onOpen: () => void; onResult: () => void }) {
  const minutes = attempt ? Math.max(1, Math.round(attempt.timeTakenMs / 60000)) : 0;
  const percent = Math.round(row.scorePercent ?? 0);
  const facts = [plural(row.itemCount, "Question"), attempt && `Taken on ${fullDate(attempt.submittedAt)}`, attempt && `${plural(minutes, "min")} taken`];
  return (
    <li data-testid="assessment-row" className={card}>
      <div className="min-w-0 flex-1">
        <StatusPill tone="green">Completed • {assessmentTypeLabel(row.type)}</StatusPill>
        <h3 className={title}>{row.title}</h3>
        <p className={line}>{facts.filter(Boolean).join(" • ")}</p>
        {!row.canStart && <p className={line}>Taken once only</p>}
      </div>
      <div className="flex flex-col sm:items-end gap-3 shrink-0">
        <span className={`self-start sm:self-end rounded-full px-2.5 py-0.5 text-[13px] sm:text-sm font-medium ${row.isPassed ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FDECC3] text-[#92400E]"}`}>
          Score: {attempt ? `${attempt.score} / ${attempt.maxScore} (${percent}%)` : `${percent}%`} • {row.isPassed ? "Passed" : "Not yet passed"}
        </span>
        <div className="flex gap-2.5">
          {row.canStart && <Button variant="outline" data-testid="open-assessment" onClick={onOpen} className="min-h-[42px] max-sm:flex-1 border-[#C9D3EA]! text-tuklas-topbar!">Try Again</Button>}
          {row.attemptId && <Button variant="outline" onClick={onResult} className="min-h-[42px] max-sm:flex-1 border-[#C9D3EA]! text-tuklas-topbar! sm:text-[15px]!">View Results</Button>}
        </div>
      </div>
    </li>
  );
}
