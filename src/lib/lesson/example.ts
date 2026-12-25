/** A worked example: what learners see comes from the section's structured data, or from its text when there is none. */
export interface WorkedExample { problem: string; steps: string[]; answer: string }

export function readExample(content: string, metadata?: string | null): WorkedExample {
  let data: Partial<WorkedExample> = {};
  if (metadata) {
    try {
      const v = JSON.parse(metadata);
      if (v && typeof v === "object" && !Array.isArray(v)) data = v;
    } catch {}
  }
  if (data.problem || !content) return { problem: data.problem || "", steps: data.steps || [], answer: data.answer || "" };

  const problem = content.match(/Problem:\s*([\s\S]*?)(?=Steps:|Solution:|Answer:|$)/i);
  const steps = content.match(/(?:Steps|Solution):\s*([\s\S]*?)(?=Answer:|$)/i);
  const answer = content.match(/Answer:\s*([\s\S]*?)$/i);
  // text without "Problem:" or "Answer:" is the problem itself
  if (!problem && !answer) return { problem: content, steps: data.steps || [], answer: data.answer || "" };
  return {
    problem: problem ? problem[1].trim() : "",
    steps: steps ? steps[1].split("\n").map((s) => s.trim().replace(/^(?:[•*-]|\d+[.)])\s+/, "")).filter(Boolean) : data.steps || [],
    answer: answer ? answer[1].trim() : "",
  };
}

/** "Step 1:" in front of a step is left out, because steps are numbered on screen. A minus sign stays: "-3 + 5 = 2" is not a bullet. */
export const stepText = (step: string) => step.replace(/^Step\s*\d+:\s*/i, "");

/** The same example as plain text, the way the lessons of the course are written. The AI tutor reads this. */
export function exampleText({ problem, steps, answer }: WorkedExample): string {
  const list = steps.map((s) => s.trim()).filter(Boolean);
  return [`Problem: ${problem}`, list.map((s, i) => `Step ${i + 1}: ${s}`).join("\n"), answer.trim() ? `Answer: ${answer}` : ""].filter(Boolean).join("\n\n");
}
