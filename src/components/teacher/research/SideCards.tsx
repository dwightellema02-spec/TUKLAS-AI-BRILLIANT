import React from "react";
import { Calculator, CircleAlert, MessagesSquare } from "lucide-react";
import { MEASURE_LEVEL, MEASURES } from "@/components/teacher/research/measure-style";
import { Panel } from "@/components/ui/Panel";
import { noteError } from "@/components/ui/styles";
import { RESEARCH_CONFIG } from "@/lib/research/research-config";
import type { InterventionObservationItem, MistakeAggregateItem } from "@/lib/research/research-types";
import { mistakeName } from "@/lib/teacher/plain-names";

const empty = "rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-6 text-center text-sm text-slate-600 leading-relaxed";
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** What the four measures are and how they are worked out, so that a study can describe them. */
export function HowItWorks() {
  return (
    <Panel icon={<Calculator />} title="How the Measures Are Worked Out" testId="how-it-works">
      <dl className="divide-y divide-[#E8EEFB]">
        {MEASURES.map((m) => (
          <div key={m.key} className="py-2.5 first:pt-0">
            <dt className="text-[15px] font-semibold text-tuklas-topbar">{m.label}</dt>
            <dd className="mt-0.5 text-sm text-slate-700 leading-relaxed">{m.how} Needs {m.needs} {m.of}.</dd>
          </div>
        ))}
        <div className="py-3">
          <dt className="text-[15px] font-semibold text-tuklas-topbar">Levels</dt>
          <dd className="mt-2"><ul className="grid grid-cols-2 gap-x-3 gap-y-2">{(["LOW", "DEVELOPING", "PROFICIENT", "HIGH"] as const).map((l) => <li key={l} className="flex items-center gap-2 text-sm text-slate-700"><span aria-hidden="true" className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: MEASURE_LEVEL[l].bar }} /><span className="min-w-0"><span className="block font-medium text-tuklas-topbar leading-snug">{MEASURE_LEVEL[l].label}</span><span className="block text-[13px] text-slate-600">{MEASURE_LEVEL[l].range}</span></span></li>)}</ul></dd>
        </div>
      </dl>
      <p className="rounded-xl bg-[#F1F5FE] px-3.5 py-3 text-sm text-[#1E3A8A] leading-relaxed">These are the app's own measures, not a standard test. They show what happened, not why. Version of the calculation: {RESEARCH_CONFIG.version}.</p>
    </Panel>
  );
}

/** The kinds of mistakes that the Mistake Analyzer found, most common first. */
export function CommonMistakes({ mistakes }: { mistakes: MistakeAggregateItem[] | null }) {
  const total = (mistakes ?? []).reduce((n, m) => n + m.count, 0);
  return (
    <Panel icon={<CircleAlert />} title="Common Mistakes" testId="common-mistakes">
      {!mistakes ? (
        <p role="alert" className={noteError}>The mistakes did not load. Please try again.</p>
      ) : mistakes.length === 0 ? (
        <p className={empty}>No kinds of mistakes yet. The Mistake Analyzer adds them after practice sets with wrong answers.</p>
      ) : (
        <>
          <p className="-mt-1 mb-3 text-sm text-slate-600">What the Mistake Analyzer found {total === 1 ? "once" : `in ${total} checks`}.</p>
          <ul className="space-y-4">
            {mistakes.map((m) => (
              <li key={m.category}>
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{mistakeName(m.category)}</span>
                  <span className="shrink-0 text-sm font-semibold text-tuklas-topbar whitespace-nowrap">{m.count} ({Math.round(m.percentage)}%)</span>
                </p>
                <span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-[#DDE9FE]"><span className="block h-full rounded-full bg-tuklas-primary" style={{ width: `${m.percentage}%` }} /></span>
                {m.recommendedPedagogicalAction && <p className="mt-2 text-sm text-slate-700 leading-relaxed"><strong className="font-semibold text-tuklas-topbar">What can help:</strong> {m.recommendedPedagogicalAction}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

/** A learner's accuracy on a skill before and after a chat with the AI Tutor about it. */
export function TutorChats({ chats }: { chats: InterventionObservationItem[] | null }) {
  const side = (title: string, e: InterventionObservationItem["beforeEvidence"]) => (
    <div className="rounded-lg border border-[#D9E2F5] bg-white px-3 py-2">
      <p className="text-[13px] text-slate-600">{title}</p>
      <p className="text-lg font-bold text-tuklas-topbar leading-tight">{(e.accuracy * 100).toFixed(0)}%</p>
      <p className="text-[13px] text-slate-600">{Math.round(e.accuracy * e.attempts)} of {e.attempts} right</p>
    </div>
  );
  return (
    <Panel icon={<MessagesSquare />} title="Before and After Tutor Chats" testId="tutor-chats">
      {!chats ? (
        <p role="alert" className={noteError}>The chats did not load. Please try again.</p>
      ) : chats.length === 0 ? (
        <p className={empty}>Nothing to compare yet. A learner appears here after a tutor chat about a skill, with at least 3 answers on that skill before the chat and 3 after it.</p>
      ) : (
        <>
          <ul className="space-y-3">
            {chats.map((c, i) => (
              <li key={i} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-3.5">
                <p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{c.studentName}</p>
                <p className="text-sm text-slate-600 leading-snug">{c.skillTitle}, {day(c.timestamp)}</p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">{side("Before the chat", c.beforeEvidence)}{side("After the chat", c.afterEvidence)}</div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-slate-600 leading-relaxed">Other things changed over the same time, so this does not show that the tutor caused the difference.</p>
        </>
      )}
    </Panel>
  );
}
