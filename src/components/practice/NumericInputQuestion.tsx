import React from "react";
import { TypedAnswer, Verdict } from "./TypedAnswer";

export interface NumericInputQuestionProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  placeholder?: string;
  verdict?: Verdict;
}

export function NumericInputQuestion({ value, onChange, disabled = false, placeholder = "Type a number", verdict }: NumericInputQuestionProps) {
  return <TypedAnswer id="numeric-answer-input" value={value} onChange={onChange} disabled={disabled} placeholder={placeholder} verdict={verdict} keys={["-", "."]} number input={{ inputMode: "numeric", pattern: "[0-9\\-.]*" }} />;
}
