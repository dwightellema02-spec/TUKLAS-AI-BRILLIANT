/** The data of a question (choices, pairs, items), whether it arrives as text or as an object. */
export function questionDataOf(question: { questionData?: unknown } | null | undefined): Record<string, any> {
  const data = question?.questionData;
  if (typeof data !== "string") return (data as Record<string, any>) ?? {};
  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
}

/** Some choices are stored as bare LaTeX ("\frac{1}{2}"). They are drawn as math; all other text stays as it is. */
export const asMath = (text: string) => (/\\[a-zA-Z]+/.test(text) && !text.includes("$") ? `$${text}$` : text);

/** An answer as the learner saw it: the words of a choice instead of its id, pairs as "a → b", an order as a list. */
export function answerText(question: { type?: string; questionData?: unknown } | null | undefined, answer: unknown): string {
  if (answer === null || answer === undefined || answer === "") return "No answer";
  if (typeof answer === "boolean") return answer ? "True" : "False";
  if (Array.isArray(answer)) return answer.map((x) => asMath(String(x))).join(", ");
  if (typeof answer === "object") return Object.entries(answer as Record<string, unknown>).map(([left, right]) => `${asMath(left)} → ${asMath(String(right))}`).join(", ");
  const text = String(answer);
  if (question?.type === "TRUE_FALSE") return /^true$/i.test(text) ? "True" : "False";
  const choice = (questionDataOf(question).choices ?? []).find((c: any) => c.id === text);
  return asMath(choice ? String(choice.text) : text);
}
