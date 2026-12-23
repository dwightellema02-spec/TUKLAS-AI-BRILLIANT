import type { MasteryLevel, SkillMasteryDTO } from "@/lib/mastery/mastery-types";

/** One skill on the Skill Mastery Levels page, with the lesson that teaches it. */
export interface SkillRow {
  id: string;
  title: string;
  level: MasteryLevel;
  answers: number;
  /** 0 to 100 */
  accuracy: number;
  lessonId: string | null;
  lessonNumber: number | null;
  lessonState: "COMPLETED" | "IN_PROGRESS" | "AVAILABLE" | "LOCKED" | null;
  lockReason: string | null;
}

export interface SkillGroup {
  id: string;
  title: string;
  code?: string;
  skills: SkillRow[];
}

const BEST_LESSON = ["IN_PROGRESS", "AVAILABLE", "COMPLETED", "LOCKED"];

/**
 * Puts the learner's skills under their competencies, in course order. Only skills that a published lesson teaches (or that
 * the learner already answered) are listed. A skill whose competency is not known goes in one last group.
 */
export function groupSkills(curriculum: any[] | null, path: any[], masteries: SkillMasteryDTO[]): SkillGroup[] {
  const lessonsOf = new Map<string, Array<{ node: any; number: number }>>();
  const titles = new Map<string, string>();
  path.forEach((node, i) => {
    for (const s of node.skills ?? []) {
      titles.set(s.id, s.title);
      lessonsOf.set(s.id, [...(lessonsOf.get(s.id) ?? []), { node, number: i + 1 }]);
    }
  });
  const mastery = new Map(masteries.map((m) => [m.skillId, m]));
  masteries.forEach((m) => titles.set(m.skillId, titles.get(m.skillId) ?? m.skillTitle));

  const row = (id: string): SkillRow => {
    const lessons = [...(lessonsOf.get(id) ?? [])].sort((a, b) => BEST_LESSON.indexOf(a.node.state) - BEST_LESSON.indexOf(b.node.state));
    const lesson = lessons[0];
    const m = mastery.get(id);
    return {
      id,
      title: titles.get(id) ?? "Skill",
      level: m?.status ?? "NOT_STARTED",
      answers: m?.attemptCount ?? 0,
      accuracy: Math.round((m?.accuracy ?? 0) * 100),
      lessonId: lesson?.node.lessonId ?? null,
      lessonNumber: lesson?.number ?? null,
      lessonState: lesson?.node.state ?? null,
      lockReason: lesson?.node.state === "LOCKED" ? (lesson.node.lockReasons?.[0] ?? null) : null,
    };
  };

  const placed = new Set<string>();
  const groups: SkillGroup[] = [];
  const units = (curriculum ?? []).flatMap((s) => s.grades ?? []).flatMap((g: any) => g.terms ?? []).flatMap((t: any) => t.units ?? []);
  for (const c of units.flatMap((u: any) => u.competencies ?? [])) {
    const skills = (c.skills ?? []).filter((s: any) => titles.has(s.id) && !placed.has(s.id));
    skills.forEach((s: any) => placed.add(s.id));
    if (skills.length) groups.push({ id: c.id, code: c.code, title: c.statement, skills: skills.map((s: any) => row(s.id)) });
  }
  const rest = [...titles.keys()].filter((id) => !placed.has(id));
  if (rest.length) groups.push({ id: "other", title: groups.length ? "Other skills" : "Skills in your lessons", skills: rest.map(row) });
  return groups;
}

/**
 * The skill to work on next: the lowest level among those already started, then the lowest accuracy. If nothing is started
 * it is the first skill whose lesson is open.
 */
export function focusSkill(rows: SkillRow[]): SkillRow | null {
  const order: MasteryLevel[] = ["LEARNING", "DEVELOPING", "PROFICIENT"];
  const started = rows.filter((r) => order.includes(r.level)).sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || a.accuracy - b.accuracy);
  return started[0] ?? rows.find((r) => r.level === "NOT_STARTED" && r.lessonState && r.lessonState !== "LOCKED") ?? null;
}
