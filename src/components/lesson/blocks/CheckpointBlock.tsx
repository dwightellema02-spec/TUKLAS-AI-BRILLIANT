import React, { useState } from "react";
import { SquarePen } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { SectionHeading } from "../SectionHeading";
import { AnswerChoices, AnswerFeedback, SubmitRow } from "../AnswerChoices";

export interface GradingResult {
  isCorrect: boolean;
  feedback: string;
  /** Present only when the student answered correctly. */
  correctAnswer?: string;
}

export interface CheckpointBlockProps {
  blockId: string;
  title?: string;
  content: string; // Question prompt or description
  metadata?: string; // JSON with options[], correctAnswer, explanation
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

export function CheckpointBlock({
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
}: CheckpointBlockProps) {
  let parsed: {
    question?: string;
    options?: string[];
    correctAnswer?: string;
    explanation?: string;
  } = {};

  if (metadata) {
    try {
      parsed = JSON.parse(metadata);
    } catch {}
  }

  const question = parsed.question || content;
  const options = Array.isArray(parsed.options) ? parsed.options : [];
  const configured = options.length >= 2;

  const [selectedOption, setSelectedOption] = useState<string>(previousAttempt?.answer || "");
  const [submitted, setSubmitted] = useState<boolean>(!!previousAttempt);
  const [isCorrect, setIsCorrect] = useState<boolean>(previousAttempt?.isCorrect ?? false);
  const [feedback, setFeedback] = useState<string>(previousAttempt?.feedback ?? parsed.explanation ?? "");
  // The answer that may be highlighted: in local mode the key itself; from the server only once found.
  const [revealedAnswer, setRevealedAnswer] = useState<string | undefined>(
    onSubmitAnswer ? (previousAttempt?.isCorrect ? previousAttempt.answer : undefined) : parsed.correctAnswer
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedOption || readOnly || pending) return;
    setError(null);
    if (onSubmitAnswer) {
      setPending(true);
      try {
        const graded = await onSubmitAnswer(blockId, selectedOption);
        setIsCorrect(graded.isCorrect);
        setFeedback(graded.feedback);
        setRevealedAnswer(graded.isCorrect ? graded.correctAnswer ?? selectedOption : undefined);
        setSubmitted(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not check your answer. Please try again.");
      } finally {
        setPending(false);
      }
      return;
    }
    if (parsed.correctAnswer === undefined) return;
    const correct = selectedOption.trim() === parsed.correctAnswer.trim();
    setIsCorrect(correct);
    setFeedback(parsed.explanation ?? "");
    setSubmitted(true);
    if (onAttempt) onAttempt(blockId, selectedOption, correct, parsed.explanation ?? "");
  };

  const handleRetry = () => {
    if (readOnly) return;
    setSubmitted(false);
  };

  // "Checkpoint 2" says nothing more than the quiz number; any other title is worth showing.
  const topic = title && !/^\s*checkpoint\s*\d*\s*$/i.test(title) ? title : undefined;
  const questionId = `checkpoint-question-${blockId}`;

  return (
    <div className="space-y-3.5">
      <SectionHeading
        icon={<SquarePen />}
        tone="text-[#EA7A12]"
        title={quizNumber ? `Checkpoint Quiz #${quizNumber}` : title || "Checkpoint Quiz"}
        note={quizNumber ? topic : undefined}
      />

      <div id={questionId} className="text-base sm:text-[17px] font-medium">
        <MathText content={question} className="text-tuklas-topbar" />
      </div>

      {!configured && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
          This question is not set up yet (it needs at least two answer choices and a correct answer).
        </p>
      )}

      <AnswerChoices
        name={`checkpoint_${blockId}`}
        labelledBy={questionId}
        options={options}
        selected={selectedOption}
        submitted={submitted}
        disabled={readOnly}
        isAnswer={(opt) => revealedAnswer !== undefined && opt.trim() === revealedAnswer.trim()}
        onSelect={setSelectedOption}
      />

      {!submitted ? (
        <SubmitRow pending={pending} disabled={!selectedOption || readOnly || pending || !configured} error={error} onSubmit={handleSubmit} onAskHint={onAskHint} />
      ) : (
        <AnswerFeedback correct={isCorrect} title={isCorrect ? "Correct! Excellent reasoning." : "Not quite, but good effort!"} text={feedback} onRetry={!isCorrect && !readOnly ? handleRetry : undefined} />
      )}
    </div>
  );
}
