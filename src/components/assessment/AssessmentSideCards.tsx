import React from "react";
import { Ban, ClipboardList, Lock, MessageSquare, Timer, TriangleAlert } from "lucide-react";
import { Panel } from "@/components/ui/Panel";

/** The rules of every assessment. */
export function GuidelinesCard({ teacher }: { teacher?: string }) {
  const rules = [
    { icon: Timer, title: "Timed Test", text: "If a test has a time limit, the timer cannot be paused once you start." },
    { icon: Ban, title: "No AI Assistance", text: "The Tuklas AI Tutor is not available during assessments.", tone: "text-[#D92D20]" },
    { icon: Lock, title: "Single Attempt", text: "You can take a pre-test or a post-test only once." },
    { icon: ClipboardList, title: "Results", text: `${teacher ?? "Your teacher"} can see your score on the teacher dashboard.` },
  ];
  return (
    <Panel title="Assessment Guidelines">
      <p className="flex items-center gap-2.5 text-base font-semibold text-tuklas-topbar"><TriangleAlert aria-hidden="true" className="w-[18px] h-[18px] text-[#D97706]" />Important Rules</p>
      <ul className="mt-2.5 space-y-2.5">
        {rules.map(({ icon: Icon, title, text, tone }) => (
          <li key={title} className="flex gap-3.5">
            <Icon aria-hidden="true" className={`w-5 h-5 mt-0.5 shrink-0 ${tone ?? "text-slate-500"}`} />
            <div className="text-[15px] leading-snug">
              <p className="font-medium text-tuklas-topbar">{title}</p>
              <p className="text-slate-600">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** The newest note a teacher wrote with a class assignment. */
export function TeacherNoticeCard({ note }: { note: { text: string; teacher?: string; about: string } | null }) {
  return (
    <Panel title="Teacher Notice">
      {note ? (
        <>
          <p className="flex items-center gap-2.5 text-base font-semibold text-tuklas-topbar"><MessageSquare aria-hidden="true" className="w-[18px] h-[18px] text-slate-500 shrink-0" />Message from {note.teacher ?? "your teacher"}</p>
          <p className="mt-1.5 text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">“{note.text}”</p>
          <p className="mt-2 text-sm text-slate-500">{note.about}</p>
        </>
      ) : (
        <p className="text-[15px] text-slate-600">There is no message from your teacher right now.</p>
      )}
    </Panel>
  );
}

export function SummaryCard({ completed, average, pending }: { completed: number; average: number | null; pending: number }) {
  const rows: Array<[string, string]> = [
    ["Assessments Completed", String(completed)],
    ["Average Score", average === null ? "None yet" : `${average}%`],
    ["Pending Assessments", String(pending)],
    ["Mastery Impact", "Counts toward your skill levels"],
  ];
  return (
    <Panel title="Assessment Summary">
      <dl className="space-y-3">
        {rows.map(([name, value]) => (
          <div key={name} className="flex items-baseline justify-between gap-4 text-[15px]">
            <dt className="text-slate-600 whitespace-nowrap">{name}</dt>
            <dd className="font-medium text-tuklas-topbar text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
