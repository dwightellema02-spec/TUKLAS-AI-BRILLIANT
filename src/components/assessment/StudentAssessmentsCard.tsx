import React, { useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";
import { dueText } from "@/lib/dashboard/day-streak";
import { CheckCircle2, Clock } from "lucide-react";

interface Row { progress: string; title: string; itemCount?: number; dueDate?: string | null }

/** Dashboard shortcut: the next assessment and how many are waiting. Renders nothing until something is assigned. */
export function StudentAssessmentsCard({ onOpen }: { onOpen: () => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    (async () => { try { const r = await authFetch("/api/student/assessments"); if (r.ok) setRows((await r.json()).data || []); } catch { /* card stays hidden */ } })();
  }, []);
  if (rows.length === 0) return null;
  const waiting = rows.filter((r) => r.progress !== "COMPLETED");
  const next = waiting[0];
  return (
    <div data-testid="student-assessments-card" className="rounded-xl border border-[#CBD9F5] bg-[#F1F6FF] px-3.5 py-3 flex items-center gap-3">
      {next ? <Clock aria-hidden="true" className="w-7 h-7 text-slate-600 shrink-0" /> : <CheckCircle2 aria-hidden="true" className="w-7 h-7 text-mastery-mastered shrink-0" />}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-tuklas-topbar leading-snug">{next ? `Upcoming: ${next.title}` : "Assessments"}</h3>
        <p className="text-xs text-slate-600 mt-0.5">
          {next ? [dueText(next.dueDate), next.itemCount ? `${next.itemCount} Qs` : "", `${waiting.length} waiting for you`].filter(Boolean).join(" • ") : "All done for now"}
        </p>
      </div>
      <button type="button" onClick={onOpen} className="h-9 px-4 rounded-lg border border-tuklas-primary text-tuklas-primary bg-white text-sm font-semibold hover:bg-blue-50 shrink-0">Open</button>
    </div>
  );
}
