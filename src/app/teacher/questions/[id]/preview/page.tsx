import React, { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, Lightbulb, Pencil, RotateCcw } from "lucide-react";
import { QuestionRenderer } from "@/components/practice/QuestionRenderer";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { QUESTION_LEVEL } from "@/components/teacher/QuestionPicker";
import { MathText } from "@/components/ui/MathText";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { asMath } from "@/lib/practice/answer-text";
import { questionTypeLabel } from "@/lib/practice/question-types";
import { QuestionValidator } from "@/lib/question-validator";

export interface TeacherQuestionPreviewPageProps {
  questionId: string;
  onNavigate?: (path: string) => void;
}

export default function TeacherQuestionPreviewPage({ questionId, onNavigate }: TeacherQuestionPreviewPageProps) {
  const [question, setQuestion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testAnswer, setTestAnswer] = useState<any>(null);
  const [validationResult, setValidationResult] = useState<any>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  useEffect(() => {
    async function loadQ() {
      setLoading(true);
      try {
        const res = await fetch(`/api/questions/${questionId}`);
        if (res.ok) {
          const json = await res.json();
          setQuestion(json.data);
        }
      } catch (e) {
        console.error("Error loading question for preview", e);
      } finally {
        setLoading(false);
      }
    }
    loadQ();
  }, [questionId]);

  const handleTestSubmit = () => {
    if (!question) return;
    const res = QuestionValidator.validate(
      {
        type: question.type,
        prompt: question.prompt,
        explanation: question.explanation,
        correctFeedback: question.correctFeedback,
        incorrectFeedback: question.incorrectFeedback,
        questionData: question.questionData,
      },
      testAnswer
    );
    setValidationResult(res);
  };

  const handleResetTest = () => {
    setTestAnswer(null);
    setValidationResult(null);
  };

  if (loading) return <PageState loading title="Opening the question…" />;
  if (!question) return <PageState icon={<HelpCircle />} title="Question not found" text="It may have been deleted." action={<button type="button" onClick={() => handleNav("/teacher/question-bank")} className={btnPrimary}>Go to the Question Bank</button>} />;

  const right = validationResult?.isCorrect;
  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Question Bank", path: "/teacher/question-bank" }, { label: "Preview and Test" }]}
        onNavigate={handleNav}
        title="Preview and Test"
        beside={<StatusPill status={question.status} />}
        text="Answer the question as a learner would, and see the feedback they get. Nothing here is saved."
        actions={<button type="button" onClick={() => handleNav(`/teacher/questions/${questionId}/edit`)} className={btnOutline}><Pencil className="w-4 h-4" />Edit Question</button>}
      />

      <Panel className="max-w-4xl" title={questionTypeLabel(question.type)} action={<span className="text-sm text-slate-600 whitespace-nowrap">Level: {QUESTION_LEVEL[question.difficulty] ?? question.difficulty}</span>}>
        <QuestionRenderer
          question={question}
          value={testAnswer}
          onChange={(val) => {
            if (!validationResult) setTestAnswer(val);
          }}
          disabled={validationResult !== null}
          verdict={validationResult ? (right ? "right" : "wrong") : null}
        />

        {validationResult && (
          <div role="status" className={`mt-4 rounded-xl border px-4 py-3.5 ${right ? "border-[#A6E0B8] bg-[#EFFBF3]" : "border-[#F3D48B] bg-[#FFF8E6]"}`}>
            <p className={`flex items-center gap-2 text-[15px] font-bold ${right ? "text-[#166534]" : "text-[#92400E]"}`}>
              {right ? <CheckCircle2 aria-hidden="true" className="w-5 h-5 shrink-0" /> : <Lightbulb aria-hidden="true" className="w-5 h-5 shrink-0" />}
              {right ? "Correct!" : "Not quite"}
            </p>
            {validationResult.feedback && <div className="mt-1 text-[15px] text-slate-800"><MathText content={validationResult.feedback} /></div>}
            {validationResult.explanation && (
              <div className="mt-3 pt-3 border-t border-black/10 text-[15px] text-slate-800">
                <p className="font-semibold text-tuklas-topbar">Explanation</p>
                <MathText content={validationResult.explanation} />
              </div>
            )}
            {validationResult.expectedAnswerDisplay && (
              <div className="mt-3 pt-3 border-t border-black/10 text-[15px] text-slate-800">
                <span className="font-semibold text-tuklas-topbar">Correct answer (teachers only): </span>
                <span className="inline-block align-top"><MathText content={asMath(validationResult.expectedAnswerDisplay)} /></span>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          {!validationResult ? (
            <button type="button" onClick={handleTestSubmit} disabled={testAnswer === null || testAnswer === undefined || testAnswer === ""} className={btnPrimary}>Check Answer</button>
          ) : (
            <button type="button" onClick={handleResetTest} className={btnOutline}><RotateCcw className="w-4 h-4" />Try Another Answer</button>
          )}
        </div>
      </Panel>
    </StaffPage>
  );
}
