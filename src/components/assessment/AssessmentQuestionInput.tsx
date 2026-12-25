import React, { useEffect } from "react";
import { MathText } from "@/components/ui/MathText";
import { MatchingQuestion } from "@/components/practice/MatchingQuestion";
import { MultipleChoiceQuestion } from "@/components/practice/MultipleChoiceQuestion";
import { OrderingQuestion } from "@/components/practice/OrderingQuestion";
import { TrueFalseQuestion } from "@/components/practice/TrueFalseQuestion";
import { TypedAnswer } from "@/components/practice/TypedAnswer";

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  type: string;
  questionData?: any;
}

/** The answer a student has given: text for most types, an object for matching, an array for ordering. */
export type AnswerValue = string | Record<string, string> | string[] | undefined;

export function isAnswered(q: AssessmentQuestion, v: AnswerValue): boolean {
  if (v === undefined) return false;
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.length > 0;
  if (q.type === "MATCHING") return Object.values(v).some((x) => x);
  return Object.keys(v).length > 0;
}

/** One question with the right input for its type. It never sees an answer key: the server removes it before sending. */
export function AssessmentQuestionInput({ q, value, onChange, disabled = false }: { q: AssessmentQuestion; value: AnswerValue; onChange: (v: AnswerValue) => void; disabled?: boolean }) {
  const d = q.questionData ?? {};
  // An ordering question shows an arrangement from the start; what is on screen is what gets submitted,
  // so leaving it untouched must not count as a blank answer.
  const orderingDefault: string[] | null = q.type === "ORDERING" && Array.isArray(d.itemsToOrder) ? d.itemsToOrder.map(String) : null;
  useEffect(() => {
    if (orderingDefault && value === undefined && !disabled) onChange(orderingDefault);
  }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const text = typeof value === "string" ? value : "";
  const input = () => {
    if (q.type === "MULTIPLE_CHOICE" && Array.isArray(d.choices)) return <MultipleChoiceQuestion choices={d.choices} value={text} onChange={onChange} disabled={disabled} />;
    if (q.type === "TRUE_FALSE") return <TrueFalseQuestion value={text === "" ? null : text === "true"} onChange={(v) => onChange(String(v))} disabled={disabled} />;
    if (q.type === "MATCHING" && Array.isArray(d.leftItems)) {
      const pairs = typeof value === "object" && value && !Array.isArray(value) ? value : {};
      return <MatchingQuestion leftItems={d.leftItems} rightOptions={d.rightOptions ?? []} value={pairs} onChange={onChange} disabled={disabled} />;
    }
    if (orderingDefault) return <OrderingQuestion items={orderingDefault} value={Array.isArray(value) ? value : orderingDefault} onChange={onChange} disabled={disabled} />;
    // numeric, text, equation and anything else: a text box
    const numeric = q.type === "NUMERIC_INPUT";
    return (
      <TypedAnswer
        id="assessment-answer"
        testId="answer-input"
        value={text}
        onChange={onChange}
        disabled={disabled}
        placeholder={d.placeholder || (numeric ? "Type a number" : "Type your answer")}
        keys={numeric ? ["-", "."] : q.type === "EQUATION" ? ["=", "-"] : ["-"]}
        number={numeric}
        unit={d.unit || undefined}
        input={{ maxLength: 200, inputMode: numeric ? "decimal" : "text" }}
      />
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[17px] sm:text-lg"><MathText content={q.prompt} className="text-tuklas-topbar" /></div>
        {d.instructions && <p className="mt-1 text-sm text-slate-600">{d.instructions}</p>}
      </div>
      {input()}
    </div>
  );
}
