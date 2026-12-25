/** A learning competency of the course with the skills under it, in course order. */
export interface CompetencyInfo { id: string; code: string; statement: string; skillIds: string[] }

/** Flattens the answer of /api/curriculum (subjects > grades > terms > units > competencies). */
export function listCompetencies(curriculum: any[] | null | undefined): CompetencyInfo[] {
  return (curriculum ?? [])
    .flatMap((s) => s.grades ?? [])
    .flatMap((g: any) => g.terms ?? [])
    .flatMap((t: any) => t.units ?? [])
    .flatMap((u: any) => u.competencies ?? [])
    .map((c: any) => ({ id: c.id, code: c.code, statement: c.statement, skillIds: (c.skills ?? []).map((s: any) => s.id) }));
}
