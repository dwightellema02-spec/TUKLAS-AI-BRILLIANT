import React, { useState } from "react";
import { Lightbulb, SquarePen } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { SectionHeading } from "../SectionHeading";
import { AnswerChoices, AnswerFeedback, SubmitRow } from "../AnswerChoices";
import type { GradingResult } from "./CheckpointBlock";

export interface QuestionBlockProps {
  blockId: string;
  title?: string;
  content: string; // Question prompt
  metadata?: string; // JSON with question, options[], correctAnswer, explanation, hint
  /** Local grading (teacher preview, where the answer key is available). */
  onAttempt?: (blockId: string, answer: string, isCorrect: boolean, feedback: string) => void;
  /** Server grading (students): the answer key never reaches the browser before the student answers. */
  onSubmitAnswer?: (blockId: string, answer: string) => Promise<GradingResult>;
  previousAttempt?: { answer: string; isCorrect: boolean; feedback?: string };
  readOnly?: boolean;
  /** Its place among the questions of the lesson: "Checkpoint Quiz #2". */
  quizNumber?: number;
  /** Opens the tutor with a hint. */
  onAskHint?: () => void;
}

export function QuestionBlock({
  blockId,
  title,
  content,
  metadata,
  onAttempt,
  onSubmitAnswer,
  previousAttempt,
  readOnly = false,
  quizNumber,
  onAskHint,
}: QuestionBlockProps) {
  let parsed: {
    question?: string;
    options?: string[];
    correctAnswer?: string;
    explanation?: string;
    hint?: string;
  } = {};

  if (metadata) {
    try {
      parsed = JSON.parse(metadata);
    } catch {}
  }

  const question = parsed.question || content;
  const options = Array.isArray(parsed.options) ? parsed.options : [];
  const configured = options.length >= 2;
  const hint = parsed.hint || "";

  const [selectedAnswer, setSelectedAnswer] = useState<string>(previousAttempt?.answer || "");
  const [submitted, setSubmitted] = useState<boolean>(!!previousAttempt);
  const [isCorrect, setIsCorrect] = useState<boolean>(previousAttempt?.isCorrect ?? false);
  const [feedback, setFeedback] = useState<string>(previousAttempt?.feedback ?? parsed.explanation ?? "");
  const [revealedAnswer, setRevealedAnswer] = useState<string | undefined>(
    onSubmitAnswer ? (previousAttempt?.isCorrect ? previousAttempt.answer : undefined) : parsed.correctAnswer
  );
  const [showHint, setShowHint] = useState<boolean>(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedAnswer || readOnly || pending) return;
    setError(null);
    if (onSubmitAnswer) {
      setPending(true);
      try {
        const graded = await onSubmitAnswer(blockId, selectedAnswer);
        setIsCorrect(graded.isCorrect);
        setFeedback(graded.feedback);
        setRevealedAnswer(graded.isCorrect ? graded.correctAnswer ?? selectedAnswer : undefined);
        setSubmitted(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not check your answer. Please try again.");
      } finally {
        setPending(false);
      }
      return;
    }
    if (parsed.correctAnswer === undefined) return;
    const correct = selectedAnswer.trim().toLowerCase() === parsed.correctAnswer.trim().toLowerCase();
    setIsCorrect(correct);
    setFeedback(parsed.explanation ?? "");
    setSubmitted(true);
    if (onAttempt) onAttempt(blockId, selectedAnswer, correct, parsed.explanation ?? "");
  };

  const questionId = `question-${blockId}`;

  return (
    <div className="space-y-3.5">
      <SectionHeading
        icon={<SquarePen />}
        tone="text-[#EA7A12]"
        title={quizNumber ? `Checkpoint Quiz #${quizNumber}` : title || "Check Your Understanding"}
        note={quizNumber ? title : undefined}
        action={hint ? (
          <button type="button" onClick={() => setShowHint(!showHint)} aria-expanded={showHint} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-amber-300 bg-amber-50 text-sm font-semibold text-amber-900 hover:bg-amber-100">
            <Lightbulb className="w-4 h-4" />
            <span>{showHint ? "Hide Hint" : "Get Hint"}</span>
          </button>
        ) : undefined}
      />

      <div id={questionId} className="text-base sm:text-[17px] font-medium">
        <MathText content={question} className="text-tuklas-topbar" />
      </div>

      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[15px]">
          <span className="font-bold text-amber-900 block">Hint</span>
          <MathText content={hint} />
        </div>
      )}

      {!configured && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
          This question is not set up yet (it needs at least two answer choices and a correct answer).
        </p>
      )}

      <AnswerChoices
        name={`question_${blockId}`}
        labelledBy={questionId}
        options={options}
        selected={selectedAnswer}
        submitted={submitted}
        disabled={readOnly}
        isAnswer={(opt) => revealedAnswer !== undefined && opt.trim().toLowerCase() === revealedAnswer.trim().toLowerCase()}
        onSelect={setSelectedAnswer}
      />

      {!submitted ? (
        <SubmitRow pending={pending} disabled={!selectedAnswer || readOnly || pending || !configured} error={error} onSubmit={handleSubmit} onAskHint={onAskHint} />
      ) : (
        <AnswerFeedback correct={isCorrect} title={isCorrect ? "Correct!" : "Incorrect"} text={feedback} onRetry={!isCorrect && !readOnly ? () => setSubmitted(false) : undefined} />
      )}
    </div>
  );
}
