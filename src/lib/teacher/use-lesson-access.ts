import { useCallback, useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";

export interface AccessLesson { lessonId: string; title: string; position: number; openForClass: boolean; openForStudents: string[] }

/**
 * Lessons are taken in course order and a learner cannot start one until the one before it is completed. When a class is ahead of
 * (or behind) that order, the teacher opens lessons early, for the whole class or for one learner. Opening changes nothing about
 * anyone's progress, and a lesson the order already allows is not affected.
 */
export function useLessonAccess(classId: string) {
  const [lessons, setLessons] = useState<AccessLesson[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await authFetch(`/api/teacher/classes/${classId}/lesson-access`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(json.error || "Could not load lesson access"); return; }
    setLessons(json.data.lessons);
  }, [classId]);
  useEffect(() => { load(); }, [load]);

  const send = async (body: { lessonId: string; studentId?: string; open?: boolean; through?: boolean }) => {
    setBusy(true); setError(null);
    try {
      const res = await authFetch(`/api/teacher/classes/${classId}/lesson-access`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setError(json.error || "That did not work");
      else setLessons(json.data.lessons);
    } finally { setBusy(false); }
  };

  return { lessons, error, busy, send };
}
export type LessonAccess = ReturnType<typeof useLessonAccess>;
