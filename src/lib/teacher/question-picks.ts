import { questionTypeLabel } from "@/lib/practice/question-types";
import type { CompetencyInfo } from "@/lib/curriculum/competency-list";
import type { BankQuestion } from "@/lib/teacher/use-assessments";

export interface QuestionTopic { id: string; label: string; questions: BankQuestion[] }

/** The bank's questions grouped by competency. Skills without a known competency stand on their own; questions without a skill come last. */
export function topicsOf(questions: BankQuestion[], competencies: CompetencyInfo[]): QuestionTopic[] {
  const topics = new Map<string, QuestionTopic>(competencies.map((c) => [c.id, { id: c.id, label: `${c.code} (${c.statement})`, questions: [] }]));
  for (const q of questions) {
    const c = q.skillId ? competencies.find((x) => x.skillIds.includes(q.skillId!)) : undefined;
    const id = c?.id ?? q.skillId ?? "none";
    if (!topics.has(id)) topics.set(id, { id, label: q.skillId ? q.skill?.title ?? "Other skill" : "No skill set", questions: [] });
    topics.get(id)!.questions.push(q);
  }
  const all = [...topics.values()].filter((t) => t.questions.length > 0);
  return [...all.filter((t) => t.id !== "none"), ...all.filter((t) => t.id === "none")];
}

/** Draws `count` questions with an equal mix of easy, average and hard ones as far as the bank allows. The same `draw` gives the same questions. */
export function pickQuestions(pool: BankQuestion[], count: number, draw: number): BankQuestion[] {
  let seed = (draw + 1) * 7919;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mixed = pool.map((q) => ({ q, k: next() })).sort((a, b) => a.k - b.k).map((x) => x.q);
  const lanes = ["EASY", "MEDIUM", "HARD"].map((d) => mixed.filter((q) => (q.difficulty ?? "MEDIUM") === d));
  const picked: BankQuestion[] = [];
  while (picked.length < count && lanes.some((l) => l.length > 0)) for (const lane of lanes) if (picked.length < count && lane.length > 0) picked.push(lane.shift()!);
  return picked;
}

/** "6 Number Answer, 4 Multiple Choice" */
export function typeSummary(questions: BankQuestion[]): string {
  const counts = new Map<string, number>();
  for (const q of questions) counts.set(q.type, (counts.get(q.type) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${n} ${questionTypeLabel(t)}`).join(", ");
}
