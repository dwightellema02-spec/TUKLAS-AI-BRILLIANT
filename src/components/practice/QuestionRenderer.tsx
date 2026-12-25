import React from "react";
import { QuestionType } from "@prisma/client";
import { MathText } from "@/components/ui/MathText";
import { questionDataOf } from "@/lib/practice/answer-text";
import { MultipleChoiceQuestion } from "./MultipleChoiceQuestion";
import { NumericInputQuestion } from "./NumericInputQuestion";
import { TextInputQuestion } from "./TextInputQuestion";
import { TrueFalseQuestion } from "./TrueFalseQuestion";
import { EquationQuestion } from "./EquationQuestion";
import { MatchingQuestion } from "./MatchingQuestion";
import { OrderingQuestion } from "./OrderingQuestion";
import type { Verdict } from "./TypedAnswer";

export interface QuestionRendererProps {
  question: {
    id: string;
    type: QuestionType;
    prompt: string;
    questionData?: string | Record<string, any>;
  };
  value: any;
  onChange: (val: any) => void;
  disabled?: boolean;
  /** Set once the answer is checked, to color the learner's answer. */
  verdict?: Verdict;
}

/** Learners get pairs and items already mixed by the server. In a teacher's preview the stored order is the answer, so it is turned around. */
const mixed = <T,>(list: T[] = []) => [...list].reverse();

/** A question and the input that fits its type. */
export function QuestionRenderer({ question, value, onChange, disabled = false, verdict = null }: QuestionRendererProps) {
  const data = questionDataOf(question);
  const common = { onChange, disabled };

  const input = () => {
    switch (question.type) {
      case "MULTIPLE_CHOICE":
        return <MultipleChoiceQuestion {...common} verdict={verdict} choices={data.choices || []} value={value || ""} />;
      case "NUMERIC_INPUT":
        return <NumericInputQuestion {...common} verdict={verdict} value={value ?? ""} />;
      case "TRUE_FALSE":
        return <TrueFalseQuestion {...common} verdict={verdict} value={typeof value === "boolean" ? value : null} />;
      case "EQUATION":
        return <EquationQuestion {...common} verdict={verdict} value={value ?? ""} variable={/(?:solve|find)[^$]*for\s+\$?([a-z])\$?/i.exec(question.prompt)?.[1]} />;
      case "MATCHING":
        return (
          <MatchingQuestion
            {...common}
            leftItems={data.leftItems || (data.matchingPairs ?? []).map((p: any) => p.left)}
            rightOptions={data.rightOptions || mixed(data.matchingPairs).map((p: any) => p.right)}
            value={value || {}}
          />
        );
      case "ORDERING": {
        const items = data.itemsToOrder || mixed(data.orderingItems);
        return <OrderingQuestion {...common} items={items} value={Array.isArray(value) ? value : items} />;
      }
      default: // TEXT_INPUT and any later type
        return <TextInputQuestion {...common} verdict={verdict} value={value ?? ""} />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-[17px] sm:text-lg"><MathText content={question.prompt} className="text-tuklas-topbar" /></div>
      <div>{input()}</div>
    </div>
  );
}
