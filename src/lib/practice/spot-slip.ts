/**
 * Names the mistake behind a wrong practice answer, for the Mistake Analyzer card. It is loaded only after the server has said
 * that an answer is wrong, and it uses the rules the AI tutor already works with. The words never contain the right answer.
 */
import { findNumberInText, parseAnyProblem, parseCompareProblem } from "@/lib/ai/conversation/arith";
import { coachFor, slipFor } from "@/lib/ai/conversation/coaching";
import { evaluateAttempt } from "@/lib/ai/conversation/evaluate";
import type { MistakeDiagnosis } from "@/lib/ai/conversation/types";
import { questionDataOf } from "@/lib/practice/answer-text";

export interface Slip {
  /** Short name for the badge. */
  label: string;
  /** What seems to have happened. */
  note: string;
  /** Something to think about before trying again. */
  question: string;
}

const COMPARED: Slip = {
  label: "Compared Sizes",
  note: "Be careful with negative numbers: a bigger size does not mean a greater value.",
  question: "On a number line, which of the numbers is farther to the right?",
};

const RULES: Partial<Record<MistakeDiagnosis, Slip>> = {
  SIGN_ERROR: { label: "Sign Confusion", note: "The size of your answer is right, but its sign is not.", question: "Should the result be positive or negative here, and how do you know?" },
  ADDED_MAGNITUDES: { label: "Sign Confusion", note: "It looks like you added the two sizes. When one number is positive and the other is negative, they pull against each other, like money you earn and money you owe.", question: "Which number is farther from zero, and what is its sign?" },
  IGNORED_SIGNS: { label: "Signs Left Out", note: "It looks like you worked with the numbers as if they were all positive.", question: "What sign does each number have, and what does that tell you to do?" },
  WRONG_OPERATION: { label: "Wrong Operation", note: "Your answer matches a different operation from the one in the problem.", question: "Which operation is the problem asking for?" },
  CALCULATION_SLIP: { label: "Calculation Slip", note: "You are close. This looks like a small slip in the arithmetic.", question: "What do you get when you do it once more, slowly?" },
  ABS_KEPT_SIGN: { label: "Kept the Negative Sign", note: "An absolute value measures a distance from zero.", question: "Can a distance ever be negative?" },
  OPPOSITE_SAME_NUMBER: { label: "Same Number Given", note: "The opposite of a number lies on the other side of zero.", question: "Which side of zero is the number on, and where would its mirror image be?" },
  EQ_WRONG_INVERSE: { label: "Wrong Inverse Operation", note: "It looks like the same operation was done again instead of being undone.", question: "Which operation undoes the one in the equation?" },
  COMPARED_MAGNITUDE: COMPARED,
};

/** Badge names for the topic slips (percent, money, rates, angles), read from what the coaching rule says. */
const TOPIC_LABELS: Array<[RegExp, string]> = [
  [/percent was not|rate was not/i, "Percent Not Converted"],
  [/other way round/i, "Reversed Division"],
  [/divided by the new value|percent of the sale price|compared with the sale price/i, "Wrong Base Value"],
  [/full turn|half-turn|straight line|straight angle|right angle|supplementary|complementary/i, "Angle Rule Mix-Up"],
  [/\bcount\b|number of sides/i, "Counting Slip"],
  [/check the direction/i, "Wrong Direction"],
  [/divided by the time/i, "Wrong Operation"],
  [/question asks|only|itself|rather than|not one side|not the amount|total of ALL|LEFT/, "Answered Another Part"],
];

const isNumber = (x: string) => /^[+\-−]?\d+(\.\d+)?$/.test(x.trim());
const toNumber = (x: string) => Number(x.trim().replace("−", "-"));

export function spotSlip(question: { type: string; prompt: string; questionData?: unknown }, answer: unknown): Slip | null {
  const data = questionDataOf(question);
  const prompt = question.prompt ?? "";

  if (question.type === "ORDERING") {
    const items: string[] = Array.isArray(answer) ? answer.map(String) : [];
    if (items.length < 3 || !items.every(isNumber)) return null;
    const order = items.map(toNumber);
    const sorted = [...order].sort((a, b) => (/greatest to least|descending/i.test(prompt) ? b - a : a - b));
    const same = (list: number[]) => list.every((x, i) => x === order[i]);
    if (same([...sorted].reverse())) return { label: "Reversed Order", note: "Your numbers are in a correct order, but it runs the other way.", question: "Does the question ask for the least or the greatest number first?" };
    if (order.some((x) => x < 0) && same([...sorted].sort((a, b) => (sorted[0] > sorted[sorted.length - 1] ? Math.abs(b) - Math.abs(a) : Math.abs(a) - Math.abs(b))))) return COMPARED;
    return null;
  }

  const choice = question.type === "MULTIPLE_CHOICE" ? String((data.choices ?? []).find((c: any) => c.id === answer)?.text ?? "") : "";
  const raw = question.type === "MULTIPLE_CHOICE" ? choice : typeof answer === "boolean" ? "" : String(answer ?? "").replace(/^\s*[a-z]\s*=/i, "");

  // A chosen statement such as "-7 < -12" is judged by itself.
  const statement = question.type === "MULTIPLE_CHOICE" ? parseCompareProblem(choice) : undefined;
  if (statement) return statement.expected === 0 && statement.a < 0 && statement.b < 0 ? COMPARED : null;

  const number = question.type === "MULTIPLE_CHOICE" && !isNumber(choice) ? undefined : findNumberInText(raw);
  const truth = typeof answer === "boolean" ? answer : undefined;
  if (number === undefined && truth === undefined) return null;

  const result = evaluateAttempt(
    { intent: "ANSWER_ATTEMPT", text: raw, language: "EN", hedged: false, frustrated: false, confused: false, givesReasoning: false, attempt: { raw, number, truth } },
    parseAnyProblem(prompt)
  );
  const rule = result.kind === "INCORRECT" && result.diagnosis ? RULES[result.diagnosis] : undefined;
  if (rule) return rule;

  const coach = number === undefined ? undefined : coachFor({ prompt, type: question.type });
  const slip = coach && slipFor(coach, number);
  return slip ? { label: TOPIC_LABELS.find(([re]) => re.test(slip.message))?.[1] ?? "Common Mix-Up", note: slip.message, question: slip.question } : null;
}
