import React from "react";
import { TypedAnswer, Verdict } from "./TypedAnswer";

export interface TextInputQuestionProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  placeholder?: string;
  verdict?: Verdict;
}

export function TextInputQuestion({ value, onChange, disabled = false, placeholder = "Type your answer", verdict }: TextInputQuestionProps) {
  return <TypedAnswer id="text-answer-input" value={value} onChange={onChange} disabled={disabled} placeholder={placeholder} verdict={verdict} keys={["-"]} note="Capital letters and extra spaces do not matter." />;
}
