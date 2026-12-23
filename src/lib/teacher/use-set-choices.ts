import { useEffect, useState } from "react";
import { getData } from "@/lib/api/get-data";
import { CompetencyInfo, listCompetencies } from "@/lib/curriculum/competency-list";
import type { BankQuestion } from "@/lib/teacher/use-assessments";

/** What a teacher can choose from while making a practice set. Null while it loads. */
export interface SetChoices { questions: BankQuestion[]; competencies: CompetencyInfo[]; lessons: any[]; skills: any[] }

/** Loads the published questions, competencies, lessons and skills the first time a window needs them. */
export function useSetChoices(needed: boolean): SetChoices | null {
  const [choices, setChoices] = useState<SetChoices | null>(null);
  useEffect(() => {
    if (!needed || choices) return;
    let alive = true;
    Promise.all([getData<BankQuestion[]>("/api/questions?status=PUBLISHED"), getData<any[]>("/api/curriculum"), getData<any[]>("/api/lessons"), getData<any[]>("/api/skills")]).then(([questions, curriculum, lessons, skills]) => {
      if (alive) setChoices({ questions: questions ?? [], competencies: listCompetencies(curriculum), lessons: lessons ?? [], skills: skills ?? [] });
    });
    return () => { alive = false; };
  }, [needed, choices]);
  return choices;
}
