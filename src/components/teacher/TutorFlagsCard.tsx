import React, { useEffect, useState } from "react";
import { TutorRobot } from "@/components/ai/TutorRobot";

interface TutorFlag {
  conversationId: string;
  lessonId: string | null;
  updatedAt: string;
  reasons: string[];
  mistakePatterns: Record<string, number>;
  recentStudentMessages: string[];
}

const PATTERN_LABELS: Record<string, string> = {
  SIGN_ERROR: "sign errors",
  IGNORED_SIGNS: "ignoring signs",
  ADDED_MAGNITUDES: "adding sizes when signs differ",
  WRONG_OPERATION: "mixing up operations",
  CALCULATION_SLIP: "arithmetic slips",
  UNKNOWN_INCORRECT: "unclassified errors",
};

/** Shows the teacher where the AI Tutor judged a student needed human help. */
export function TutorFlagsCard({ studentId }: { studentId: string }) {
  const [flags, setFlags] = useState<TutorFlag[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/teacher/students/${studentId}/tutor-flags`)
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => !cancelled && setFlags(j.data ?? []))
      .catch(() => !cancelled && setFlags([]));
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  if (!flags || flags.length === 0) return null;

  return (
    <section aria-label="AI Tutor needs your help" className="rounded-2xl border border-[#F3D48B] bg-[#FFF8E6] shadow-card p-4 sm:p-5">
      <h2 className="flex items-center gap-3 text-[17px] sm:text-lg font-bold text-tuklas-topbar leading-tight"><TutorRobot className="w-9 h-9 shrink-0" />The AI Tutor Asked for Your Help</h2>
      <ul className="mt-2 divide-y divide-[#F3E3B8]">
        {flags.map((f) => (
          <li key={f.conversationId} className="py-3 last:pb-0 text-sm text-slate-800 leading-snug">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <p className="font-semibold text-tuklas-topbar">{f.reasons.join("; ")}</p>
              <p className="text-[13px] text-slate-600">{new Date(f.updatedAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
            </div>
            {Object.keys(f.mistakePatterns).length > 0 && (
              <p className="mt-1">
                Mistake patterns:{" "}
                {Object.entries(f.mistakePatterns)
                  .map(([k, n]) => `${PATTERN_LABELS[k] ?? k} (${n})`)
                  .join(", ")}
              </p>
            )}
            {f.recentStudentMessages.length > 0 && (
              <p className="mt-1 text-slate-700">Recent messages: {f.recentStudentMessages.map((m) => `"${m}"`).join(" ")}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
