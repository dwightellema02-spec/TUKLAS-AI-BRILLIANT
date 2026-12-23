import { RefObject, useEffect, useState } from "react";
import { getData } from "@/lib/api/get-data";

export interface CourseUnit { id: string; term: string; title: string; about: string; lessons: number }

/** The units of the course that have published lessons, in course order. */
export function unitsWithLessons(curriculum: any[]): CourseUnit[] {
  return curriculum
    .flatMap((subject) => subject.grades ?? [])
    .flatMap((grade: any) => grade.terms ?? [])
    .flatMap((term: any) => (term.units ?? []).map((u: any) => ({ id: u.id, term: term.name, title: u.title, about: u.description ?? "", lessons: (u.lessons ?? []).filter((l: any) => l.status === "PUBLISHED").length })))
    .filter((u) => u.lessons > 0);
}

/** Reads the units once `near` comes close to the screen, because the answer is large and many visitors only sign in. Undefined while loading, null when it failed. */
export function useCourseUnits(near: RefObject<HTMLElement | null>): CourseUnit[] | null | undefined {
  const [units, setUnits] = useState<CourseUnit[] | null | undefined>(undefined);
  useEffect(() => {
    let open = true;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      getData<any[]>("/api/curriculum").then((all) => { if (open) setUnits(all && unitsWithLessons(all)); });
    }, { rootMargin: "500px" });
    if (near.current) seen.observe(near.current);
    return () => { open = false; seen.disconnect(); };
  }, [near]);
  return units;
}
