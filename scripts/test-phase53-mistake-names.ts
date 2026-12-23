/**
 * Phase 53: the Mistake Analyzer card on the practice screen names the slip behind a wrong answer.
 * Checks that the names fit the answers and that no message gives the right answer away.
 * Run: npx tsx scripts/test-phase53-mistake-names.ts
 */
import { spotSlip } from "../src/lib/practice/spot-slip";
import { answerText } from "../src/lib/practice/answer-text";

let pass = 0;
let fail = 0;
const ok = (name: string, good: boolean, detail = "") => {
  if (good) pass++;
  else fail++;
  console.log(`${good ? "PASS" : "FAIL"} ${name}${good ? "" : `  -> ${detail}`}`);
};

const mc = (texts: string[]) => ({ choices: texts.map((text, i) => ({ id: `c${i}`, text })) });
type Case = { name: string; type: string; prompt: string; answer: unknown; label: string | null; right?: number; data?: unknown };
const SUM = "Evaluate the sum: $$(-8) + 13 = ?$$";
const ORDER = "Arrange the integers from **least to greatest**:";
const CASES: Case[] = [
  { name: "sizes added when the signs differ", type: "NUMERIC_INPUT", prompt: SUM, answer: "-21", label: "Sign Confusion", right: 5 },
  { name: "right size, wrong sign", type: "NUMERIC_INPUT", prompt: "Evaluate: $$(-6) + (-9)$$", answer: "15", label: "Sign Confusion", right: -15 },
  { name: "another operation", type: "NUMERIC_INPUT", prompt: "Evaluate: $$7 \\times (-3)$$", answer: "4", label: "Wrong Operation", right: -21 },
  { name: "a small slip", type: "NUMERIC_INPUT", prompt: "Evaluate: $$(-20) + 45$$", answer: "24", label: "Calculation Slip", right: 25 },
  { name: "absolute value left negative", type: "NUMERIC_INPUT", prompt: "What is the value of $|-14|$?", answer: "-14", label: "Kept the Negative Sign", right: 14 },
  { name: "the number instead of its opposite", type: "TEXT_INPUT", prompt: "What is the opposite (additive inverse) of $-8$?", answer: "-8", label: "Same Number Given", right: 8 },
  { name: "equation: operation repeated", type: "EQUATION", prompt: "Solve the linear equation for $x$: $$x + 5 = 12$$", answer: "x = 17", label: "Wrong Inverse Operation", right: 7 },
  {
    name: "a false statement about negatives",
    type: "MULTIPLE_CHOICE",
    prompt: "Which of the following inequality statements is **true**?",
    answer: "c1",
    label: "Compared Sizes",
    data: mc(["-10 > -4", "-7 < -12", "-15 < -3", "0 < -6"]),
  },
  { name: "order runs the other way", type: "ORDERING", prompt: ORDER, answer: ["3", "0", "-2", "-5"], label: "Reversed Order" },
  { name: "negatives ordered by size", type: "ORDERING", prompt: ORDER, answer: ["0", "-2", "3", "-5"], label: "Compared Sizes" },
  { name: "an answer that matches no known slip", type: "NUMERIC_INPUT", prompt: SUM, answer: "100", label: null },
  { name: "words where a number is expected", type: "NUMERIC_INPUT", prompt: SUM, answer: "hello", label: null },
  { name: "a choice made of words", type: "MULTIPLE_CHOICE", prompt: "Which angle pair is complementary?", answer: "c0", label: null, data: mc(["Angles A and B", "Angles B and C"]) },
  { name: "matching has no named slip", type: "MATCHING", prompt: "Match each integer with its opposite", answer: { "3": "12" }, label: null },
];

for (const c of CASES) {
  const slip = spotSlip({ type: c.type, prompt: c.prompt, questionData: c.data }, c.answer);
  ok(c.name, (slip?.label ?? null) === c.label, JSON.stringify(slip));
  if (slip && c.right !== undefined) {
    const words = `${slip.note} ${slip.question}`;
    const numbers = (words.replace(/−/g, "-").match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    ok("   and it does not give the right answer away", !numbers.includes(c.right), words);
  }
}

ok("a choice is shown in words", answerText({ type: "MULTIPLE_CHOICE", questionData: mc(["2", "\\frac{1}{2}"]) }, "c1") === "$\\frac{1}{2}$");
ok("true or false in words", answerText({ type: "TRUE_FALSE" }, false) === "False");
ok("pairs with arrows", answerText({ type: "MATCHING" }, { "-5": "5", "3": "-3" }).includes("-5 → 5"));
ok("no answer", answerText({ type: "TEXT_INPUT" }, null) === "No answer");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
