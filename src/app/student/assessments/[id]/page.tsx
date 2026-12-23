import React, { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Ban, Check, ChevronLeft, ChevronRight, ClipboardList, Eye, Hourglass, Lock, Timer } from "lucide-react";
import { AssessmentQuestionInput, isAnswered, type AnswerValue } from "@/components/assessment/AssessmentQuestionInput";
import { StatusPill } from "@/components/assessment/AssessmentCards";
import { AnswerReview } from "@/components/practice/AnswerReview";
import { PageBar } from "@/components/shared/shell/PageBar";
import { Button } from "@/components/ui/Button";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useTutorOff } from "@/lib/ai/open-tutor";
import { getData } from "@/lib/api/get-data";
import { assessmentTypeLabel, isTakenOnce } from "@/lib/assessment/type-label";
import { authFetch } from "@/lib/auth/auth-context";
import { answerText } from "@/lib/practice/answer-text";
import { questionTypeLabel } from "@/lib/practice/question-types";

interface Item { id: string; questionId: string; points: number; question: { id: string; prompt: string; type: string; questionData?: any } }
interface Assessment { id: string; title: string; description?: string; type: string; timeLimitMinutes?: number; passingScorePercent: number; items: Item[]; totalPoints: number }
interface Result {
  id: string; score: number; maxScore: number; scorePercent: number; isPassed: boolean; timedOut?: boolean; answersHidden?: boolean; submittedAt?: string; timeTakenMs?: number;
  skillBreakdown: Record<string, { skillTitle: string; correct: number; total: number; accuracy: number }>;
  responses: Array<{ id: string; questionId?: string; prompt: string; studentAnswer: string; correctAnswer?: string; isCorrect: boolean; feedbackGiven?: string }>;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** What a question without its own feedback says. In a review the "Correct" or "Incorrect" label already tells this. */
const STANDARD_FEEDBACK = /^(Correct! Well done\.|Not quite\. Check your steps and try again\.)$/;

/** Questions that have no skill of their own. */
const OTHER = "Other questions";

/** Matching and ordering answers are kept as JSON text. */
const parsed = (answer: string): unknown => {
  if (!/^[[{]/.test(answer)) return answer;
  try { return JSON.parse(answer); } catch { return answer; }
};

export default function StudentAssessmentPage({ assessmentId, onNavigate }: { assessmentId: string; onNavigate?: (path: string) => void }) {
  const go = (p: string) => (onNavigate ? onNavigate(p) : (window.location.pathname = p));
  const resultId = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("result") : null;
  const [asm, setAsm] = useState<Assessment | null>(null);
  const [phase, setPhase] = useState<"loading" | "intro" | "taking" | "done" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const submittedRef = useRef(false);
  const storeKey = attemptId ? `tuklas_asm_${attemptId}` : null;
  useTutorOff(phase === "taking");

  // A result keeps the id of each skill, but not always its name. The learner's own skill list has the names.
  const [skillNames, setSkillNames] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    if (phase === "done") getData<Array<{ skillId: string; skillTitle: string }>>("/api/student/mastery").then((rows) => setSkillNames(Object.fromEntries((rows ?? []).map((m) => [m.skillId, m.skillTitle]))));
  }, [phase]);

  // load the assessment (and the result, when one was asked for)
  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch(`/api/student/assessments/${assessmentId}`);
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Could not open this assessment");
        setAsm(json.data);
        if (resultId) {
          const r = await authFetch(`/api/student/assessments/attempts/${resultId}`);
          const rj = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(rj.error || "Could not load the result");
          setResult(rj.data);
          setPhase("done");
        } else setPhase("intro");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not open this assessment");
        setPhase("error");
      }
    })();
  }, [assessmentId, resultId]);

  // answers survive a refresh (this device only; cleared once submitted)
  useEffect(() => {
    if (!storeKey) return;
    try { const saved = sessionStorage.getItem(storeKey); if (saved) setAnswers(JSON.parse(saved)); } catch { /* storage unavailable */ }
  }, [storeKey]);
  useEffect(() => {
    if (!storeKey || phase !== "taking") return;
    try { sessionStorage.setItem(storeKey, JSON.stringify(answers)); } catch { /* storage unavailable */ }
  }, [answers, storeKey, phase]);

  const begin = async () => {
    setBusy(true); setError(null);
    try {
      const res = await authFetch(`/api/student/assessments/${assessmentId}/start`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not start");
      setAttemptId(json.data.attemptId);
      setSecondsLeft(json.data.secondsLeft);
      setPhase("taking");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start");
    } finally { setBusy(false); }
  };

  const submit = useCallback(async () => {
    if (!attemptId || !asm || submittedRef.current) return;
    submittedRef.current = true;
    setBusy(true); setError(null); setConfirming(false);
    try {
      const responses = asm.items.map((it) => ({ assessmentItemId: it.id, questionId: it.questionId, studentAnswer: answers[it.id] ?? "" }));
      const res = await authFetch(`/api/student/assessments/attempts/${attemptId}/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ responses }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not submit");
      try { if (storeKey) sessionStorage.removeItem(storeKey); } catch { /* */ }
      setResult(json.data);
      setPhase("done");
    } catch (e) {
      submittedRef.current = false;
      setError(e instanceof Error ? e.message : "Could not submit. Your answers are still here, so you can try again.");
    } finally { setBusy(false); }
  }, [attemptId, asm, answers, storeKey]);

  // Countdown from a fixed deadline (not by counting ticks: background tabs throttle timers). At zero the attempt is submitted.
  const deadlineRef = useRef<number | null>(null);
  useEffect(() => {
    if (phase !== "taking" || secondsLeft === null) return;
    if (deadlineRef.current === null) deadlineRef.current = Date.now() + secondsLeft * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil(((deadlineRef.current as number) - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) submit();
    };
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [phase, secondsLeft === null, submit]);

  const unanswered = useMemo(() => (asm ? asm.items.filter((it) => !isAnswered(it.question, answers[it.id])).length : 0), [asm, answers]);

  // A new screen of the test starts at its top.
  useEffect(() => { if (phase === "taking" || phase === "done") window.scrollTo(0, 0); }, [phase]);

  const bar = (
    <PageBar>
      <div className="flex items-center gap-3 text-[15px] lg:text-[17px] leading-tight min-w-0">
        <button type="button" onClick={() => go("/student/assessments")} className="shrink-0 inline-flex items-center gap-2 py-1 font-semibold text-tuklas-primary hover:underline">
          <ArrowLeft aria-hidden="true" className="w-[18px] h-[18px]" />
          <span>My Assessments</span>
        </button>
        {asm && <><span aria-hidden="true" className="w-px h-5 bg-[#C9D3EA] shrink-0" /><span className="font-medium text-tuklas-topbar truncate">{asm.title}</span></>}
      </div>
    </PageBar>
  );
  const shell = (children: ReactNode, width = "max-w-[1480px]") => <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">{bar}<div className={`${width} mx-auto`}>{children}</div></div>;
  const problem = error && <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"><AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0" />{error}</p>;

  if (phase === "loading") return <>{bar}<PageState loading title="Opening your assessment" /></>;
  if (phase === "error") return <>{bar}<PageState icon={<AlertCircle />} title="This assessment could not be opened" text={error ?? undefined} action={<Button variant="primary" onClick={() => go("/student/assessments")}>Back to my assessments</Button>} /></>;
  if (!asm) return null;

  if (phase === "intro") {
    const once = isTakenOnce(asm.type);
    const facts = [
      { icon: ClipboardList, title: `${plural(asm.items.length, "question")}, ${plural(asm.totalPoints, "point")}` },
      asm.timeLimitMinutes
        ? { icon: Timer, title: `You have ${plural(asm.timeLimitMinutes, "minute")}`, text: "The timer starts when you press Start and cannot be paused. Your answers are sent automatically when it ends." }
        : { icon: Hourglass, title: "There is no time limit" },
      once
        ? { icon: Lock, title: "You can take this only once", text: "The right answers are not shown afterwards, so please do your own best work." }
        : { icon: Eye, title: "You will see which answers were right after you submit" },
      { icon: Ban, title: "The AI tutor is not available during an assessment", tone: "text-[#D92D20]" },
    ];
    return shell(
      <section className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-5 sm:p-7">
        <StatusPill tone="red">{assessmentTypeLabel(asm.type)}</StatusPill>
        <h1 className="mt-2.5 text-2xl sm:text-[28px] font-bold text-tuklas-topbar leading-tight">{asm.title}</h1>
        {asm.description && <p className="mt-1.5 text-[15px] sm:text-base text-slate-600">{asm.description}</p>}
        <h2 className="mt-6 text-base font-semibold text-tuklas-topbar">Before you start</h2>
        <ul className="mt-2 divide-y divide-[#E8EEFB] border-y border-[#E8EEFB]">
          {facts.map(({ icon: Icon, title, text, tone }) => (
            <li key={title} className="flex gap-3.5 py-3 text-[15px] sm:text-base">
              <Icon aria-hidden="true" className={`w-5 h-5 mt-0.5 shrink-0 ${tone ?? "text-tuklas-primary"}`} />
              <div><p className="font-medium text-tuklas-topbar">{title}</p>{text && <p className="text-slate-600 text-[15px]">{text}</p>}</div>
            </li>
          ))}
        </ul>
        {problem && <div className="mt-4">{problem}</div>}
        <Button variant="primary" data-testid="begin-assessment" disabled={busy} onClick={begin} className="mt-6 min-h-[48px] px-6! text-base! max-sm:w-full"><span>{busy ? "Starting…" : "Start Assessment"}</span><ArrowRight aria-hidden="true" className="w-[18px] h-[18px]" /></Button>
      </section>,
      "max-w-3xl"
    );
  }

  if (phase === "taking") {
    const it = asm.items[index];
    const total = asm.items.length;
    const low = secondsLeft !== null && secondsLeft <= 60;
    return shell(
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="min-w-0 space-y-4">
          <div className="sticky top-14 lg:top-[84px] z-20 -mx-4 lg:-mx-6 xl:mx-0 -mt-4 lg:-mt-6 px-4 lg:px-6 xl:px-0 pt-3 lg:pt-5 pb-3 bg-tuklas-canvas">
            <div className="flex items-center justify-between gap-4 min-h-9">
              <p className="text-[15px] sm:text-base text-slate-600"><strong className="font-semibold text-tuklas-topbar">Question {index + 1} of {total}</strong> • {plural(it.points, "point")}</p>
              {secondsLeft !== null && (
                <span data-testid="timer" role="timer" aria-live="off" className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-base font-semibold tabular-nums ${low ? "border-[#F3B8B4] bg-[#FDE2E1] text-[#B42318]" : "border-[#C9D9F8] bg-white text-tuklas-topbar"}`}>
                  <Timer aria-hidden="true" className="w-[18px] h-[18px]" />{fmt(secondsLeft)}
                </span>
              )}
            </div>
            <div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={total} aria-valuenow={total - unanswered} className="mt-2 h-2 rounded-full bg-[#D3DFF9] overflow-hidden">
              <div className="h-full rounded-full bg-tuklas-primary transition-[width]" style={{ width: `${((total - unanswered) / total) * 100}%` }} />
            </div>
          </div>

          <section aria-label={`Question ${index + 1}`} className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5">
            <AssessmentQuestionInput key={it.id} q={it.question} value={answers[it.id]} onChange={(v) => setAnswers((a) => ({ ...a, [it.id]: v }))} disabled={busy} />
          </section>
          {problem}
          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" disabled={index === 0 || busy} onClick={() => setIndex(index - 1)} className="min-h-[46px] border-[#B9CBF3]! text-tuklas-primary!"><ChevronLeft aria-hidden="true" className="w-4 h-4" /><span>Previous</span></Button>
            {index < total - 1 ? (
              <Button variant="primary" data-testid="next-question" disabled={busy} onClick={() => setIndex(index + 1)} className="min-h-[46px] px-6! text-base!"><span>Next</span><ChevronRight aria-hidden="true" className="w-4 h-4" /></Button>
            ) : (
              <Button variant="primary" data-testid="review-submit" disabled={busy} onClick={() => setConfirming(true)} className="min-h-[46px] px-6! text-base!"><span>Finish</span><Check aria-hidden="true" className="w-4 h-4" /></Button>
            )}
          </div>
        </div>

        <Panel title="Questions">
          <div role="group" aria-label="Go to a question" className="flex flex-wrap gap-2">
            {asm.items.map((x, i) => {
              const answered = isAnswered(x.question, answers[x.id]);
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-label={`Question ${i + 1}${answered ? " (answered)" : ""}`}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => setIndex(i)}
                  className={`w-11 h-11 rounded-lg border text-[15px] font-semibold ${i === index ? "border-tuklas-primary bg-tuklas-primary text-white" : answered ? "border-[#A9C3F7] bg-[#DDE9FE] text-tuklas-primary" : "border-[#C9D3EA] bg-white text-slate-600 hover:border-tuklas-primary hover:text-tuklas-primary"}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <p className="mt-3.5 text-[15px] text-slate-600">{total - unanswered} of {total} answered</p>
          <p className="mt-3 pt-3 border-t border-[#E8EEFB] text-sm text-slate-600 leading-relaxed">Your answers are kept on this device while you work. Your teacher gets them when you submit{secondsLeft !== null ? " or when the time ends" : ""}.</p>
        </Panel>

        {confirming && (
          <div role="dialog" aria-modal="true" aria-label="Submit your answers" className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <h2 className="text-lg font-bold text-tuklas-topbar">Submit your answers?</h2>
              <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{unanswered > 0 ? `${plural(unanswered, "question")} ${unanswered === 1 ? "is" : "are"} not answered yet and will count as wrong.` : "All questions are answered."} You cannot change them after you submit.</p>
              <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                <Button variant="outline" onClick={() => setConfirming(false)} className="min-h-[44px] max-sm:flex-1 border-[#B9CBF3]! text-tuklas-primary!">Keep working</Button>
                <Button variant="primary" data-testid="confirm-submit" disabled={busy} onClick={submit} className="min-h-[44px] max-sm:flex-1">{busy ? "Submitting…" : "Submit"}</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // done
  const r = result!;
  const skills = new Map<string, { correct: number; total: number }>();
  for (const [id, s] of Object.entries(skillNames ? r.skillBreakdown ?? {} : {})) {
    const name = id === "general_skill" ? OTHER : skillNames![id] ?? s.skillTitle, before = skills.get(name) ?? { correct: 0, total: 0 };
    skills.set(name, { correct: before.correct + s.correct, total: before.total + s.total });
  }
  const questionOf = (x: Result["responses"][number]) => asm.items.find((it) => it.questionId === x.questionId)?.question;
  const minutes = r.timeTakenMs ? Math.max(1, Math.round(r.timeTakenMs / 60000)) : 0;
  return shell(
    <div data-testid="assessment-result" className="space-y-5">
      <section className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center gap-x-8 gap-y-5">
          <ProgressRing percent={r.scorePercent} label="Your score" size={132} />
          <div className="min-w-0">
            <StatusPill tone="green">Completed • {assessmentTypeLabel(asm.type)}</StatusPill>
            <h1 className="mt-2 text-2xl font-bold text-tuklas-topbar leading-tight">{asm.title}</h1>
            <p className="mt-1.5 text-base text-slate-700">{r.score} of {r.maxScore} points • {r.isPassed ? "Passed" : `The passing score is ${asm.passingScorePercent}%`}</p>
            {r.submittedAt && <p className="mt-0.5 text-[15px] text-slate-600">Taken on {new Date(r.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}{minutes ? ` • ${plural(minutes, "min")} taken` : ""}</p>}
            {r.timedOut && <p className="mt-1 text-[15px] text-[#B45309]">This was handed in after the time limit.</p>}
          </div>
        </div>
        {skills.size > (skills.has(OTHER) ? 1 : 0) && (
          <div className="mt-6">
            <h2 className="text-lg font-bold text-tuklas-topbar">By skill</h2>
            <ul className="mt-3 grid sm:grid-cols-2 gap-x-8 gap-y-3.5">
              {[...skills].map(([name, s]) => (
                <li key={name}>
                  <div className="flex justify-between gap-3 text-[15px]"><span className="text-slate-700">{name}</span><span className="font-semibold text-tuklas-topbar whitespace-nowrap">{s.correct} / {s.total}</span></div>
                  <div aria-hidden="true" className="mt-1.5 h-2 rounded-full bg-[#D3DFF9] overflow-hidden"><div className="h-full rounded-full bg-tuklas-primary" style={{ width: `${(s.correct / Math.max(1, s.total)) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {r.answersHidden && <p data-testid="answers-hidden" className="mt-6 rounded-xl border border-[#D9E2F5] bg-[#F5F8FF] px-4 py-3 text-[15px] text-slate-700">Your teacher uses this test to see how the class is learning, so the right answers are not shown. Your tutor and lessons will help you with anything that was tricky.</p>}
        <Button variant="outline" onClick={() => go("/student/assessments")} className="mt-6 min-h-[44px] border-[#B9CBF3]! text-tuklas-primary!"><ArrowLeft aria-hidden="true" className="w-4 h-4" /><span>Back to my assessments</span></Button>
      </section>
      {!r.answersHidden && (
        <AnswerReview
          title="Your answers"
          answers={r.responses.map((x) => {
            const question = questionOf(x);
            return {
              id: x.id,
              detail: question && questionTypeLabel(question.type),
              prompt: x.prompt,
              isCorrect: x.isCorrect,
              yours: x.studentAnswer ? answerText(question, parsed(x.studentAnswer)) : "(blank)",
              correct: x.isCorrect ? undefined : x.correctAnswer && answerText(question, parsed(x.correctAnswer)),
              note: x.feedbackGiven && !STANDARD_FEEDBACK.test(x.feedbackGiven) ? x.feedbackGiven : undefined,
            };
          })}
        />
      )}
    </div>,
    "max-w-4xl"
  );
}
