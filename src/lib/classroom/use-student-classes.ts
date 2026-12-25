import { FormEvent, useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";
import { clearPendingClassCode, readPendingClassCode } from "@/lib/classroom/pending-class-code";

export interface ClassItem { id: string; name: string; teacherName?: string }
export interface AssignmentItem {
  id: string; title: string; description: string | null; classroomName: string;
  lessonId: string | null; lessonTitle: string | null; practiceSetId?: string | null; dueDate: string | null; state: string;
}

/** The learner's classes and class assignments, and joining or leaving a class. */
export function useStudentClasses() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [code, setCode] = useState(() => readPendingClassCode());
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    try {
      const [c, a] = await Promise.all([authFetch("/api/student/classes"), authFetch("/api/student/assignments")]);
      if (c.ok) setClasses((await c.json()).data || []);
      if (a.ok) setAssignments((await a.json()).data || []);
    } catch {
      /* leave the card empty if the network is down */
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => { load(); }, []);

  const join = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await authFetch("/api/student/classes/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not join the class");
      setMessage({ ok: true, text: `You joined ${json.data.name}.` });
      setCode("");
      clearPendingClassCode();
      await load();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : "Could not join the class" });
    } finally {
      setBusy(false);
    }
  };

  const leave = async (c: ClassItem) => {
    if (!window.confirm(`Leave ${c.name}?`)) return;
    const res = await authFetch(`/api/student/classes/${c.id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return { classes, assignments, code, setCode, busy, loaded, message, join, leave };
}
