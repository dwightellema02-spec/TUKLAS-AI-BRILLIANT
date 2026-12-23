import React from "react";
import { ArrowRight, Headphones, Lightbulb } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import type { QuickHelpTopicDTO } from "@/lib/dashboard/student-dashboard-types";

/** "Need Help?" card with the robot. */
export function NeedHelpCard({ onOpenChat }: { onOpenChat: () => void }) {
  return (
    <section id="ai-tutor" aria-labelledby="need-help" className="scroll-mt-24 h-full rounded-2xl border border-[#C5D5F7] shadow-card bg-gradient-to-br from-[#DCE7FF] to-[#BBD0FB] px-4 sm:px-5 pt-4 flex flex-col overflow-hidden">
      <h2 id="need-help" className="flex items-center gap-2.5 text-[17px] sm:text-lg font-bold text-tuklas-topbar">
        <Headphones aria-hidden="true" className="w-[22px] h-[22px]" />
        Need Help?
      </h2>
      <div className="flex-1 flex items-end gap-3 mt-2">
        <img src="/images/tuklas-ai-robot.png" alt="" aria-hidden="true" className="w-[96px] 2xl:w-[112px] h-auto shrink-0 object-contain" />
        <div className="flex-1 min-w-0 self-center pb-4 flex flex-col sm:flex-row md:flex-col 2xl:flex-row items-start sm:items-center md:items-start 2xl:items-center gap-3">
          <p className="relative bg-white rounded-xl px-3.5 py-2.5 text-[13px] text-slate-700 leading-snug flex-1 before:content-[''] before:absolute before:-left-2 before:top-4 before:border-y-[7px] before:border-y-transparent before:border-r-[9px] before:border-r-white">
            <span className="block font-bold text-tuklas-topbar">Ask Tuklas AI Tutor!</span>
            Get hints, ask questions, and learn step-by-step.
          </p>
          <button type="button" onClick={onOpenChat} className="h-10 px-4 rounded-full bg-tuklas-navy-btn hover:bg-tuklas-topbar text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
            Chat Now <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

/** One-click questions that open the tutor with the topic already filled in. */
export function QuickHelpTopics({ topics, onSelectTopic }: { topics: QuickHelpTopicDTO[]; onSelectTopic: (topic: QuickHelpTopicDTO) => void }) {
  if (topics.length === 0) return null;
  return (
    <Panel icon={<Lightbulb />} title="Quick Questions for the AI Tutor" className="h-full">
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
        {topics.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onSelectTopic(t)} className="w-full h-full text-left px-3.5 py-3 rounded-xl border border-[#D5DFF5] bg-[#F5F8FF] hover:border-tuklas-accent-blue text-sm font-medium text-tuklas-topbar flex items-center justify-between gap-2">
              <span>{t.topic}</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4 text-tuklas-accent-blue shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
