import React from "react";
import { TypedAnswer, Verdict } from "./TypedAnswer";

export interface EquationQuestionProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** The letter used in the equation, for its key. */
  variable?: string;
  verdict?: Verdict;
}

export function EquationQuestion({ value, onChange, disabled = false, variable = "x", placeholder = "Type your answer", verdict }: EquationQuestionProps) {
  return <TypedAnswer id="equation-answer-input" value={value} onChange={onChange} disabled={disabled} placeholder={placeholder} verdict={verdict} keys={[variable, "=", "-"]} note={<>Write only the number, or the whole answer starting with {variable} =</>} />;
}
