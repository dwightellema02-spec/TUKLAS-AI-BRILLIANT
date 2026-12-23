import React from "react";
import { ArrowRight, Check, Lock, Play } from "lucide-react";
import { LessonIcon } from "@/components/dashboard/LessonIcon";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { lessonDay, shortLessonTitle } from "@/lib/lessons/lesson-title";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";

/** A lesson as /api/student/learning-path sends it. */
export interface RoadmapNode {
  lessonId: string;
  title: string;
  description?: string;
  sequenceOrder: number;
  estimatedMinutes?: number;
  state: "COMPLETED" | "IN_PROGRESS" | "AVAILABLE" | "LOCKED";
  progressPercentage?: number;
  openedByTeacher?: boolean;
  lockReasons?: string[];
  skills?: Array<{ id: string; title: string }>;
}

const DOT = {
  COMPLETED: "bg-[#3BAA5C] text-white",
  IN_PROGRESS: "bg-tuklas-accent-blue text-white ring-4 ring-[#D5E3FF]",
  AVAILABLE: "bg-white text-tuklas-accent-blue border-2 border-tuklas-accent-blue",
  LOCKED: "bg-[#E8ECF4] text-slate-500",
};
const CARD = {
  COMPLETED: "border border-[#D9E2F5] bg-white hover:border-[#9DB9F2]",
  IN_PROGRESS: "border-2 border-tuklas-accent-blue bg-white",
  AVAILABLE: "border-2 border-dashed border-[#9DB9F2] bg-white hover:border-tuklas-accent-blue",
  LOCKED: "border border-[#DFE6F4] bg-[#F7F9FD] hover:border-[#C3CFE8]",
};
const PILL = {
  COMPLETED: "bg-[#D9F7E4] text-[#14713A]",
  IN_PROGRESS: "bg-tuklas-accent-blue text-white",
  AVAILABLE: "bg-[#DCE8FF] text-tuklas-primary",
  LOCKED: "bg-[#E8ECF4] text-slate-600",
};

const stateText = (n: RoadmapNode) =>
  n.state === "COMPLETED" ? "Completed" : n.state === "IN_PROGRESS" ? `In Progress (${n.progressPercentage ?? 0}%)` : n.state === "AVAILABLE" ? (n.openedByTeacher ? "Opened by your teacher" : "Ready to Start") : "Locked";

/**
 * All lessons of the course, one under another, joined by a line that is green as far as the learner has come. On a phone a
 * locked lesson shows only its title and what opens it, so that the list stays short.
 */
export function LessonRoadmap({ nodes, masteries, onOpen, onSkill }: { nodes: RoadmapNode[]; masteries: SkillMasteryDTO[]; onOpen: (node: RoadmapNode) => void; onSkill: (skillId: string) => void }) {
  const levels = new Map(masteries.map((m) => [m.skillId, m.status]));
  return (
    <ol>
      {nodes.map((node, i) => (
        <li key={node.lessonId} className="relative pl-11 sm:pl-[60px] pb-3.5 last:pb-0">
          {i < nodes.length - 1 && <span aria-hidden="true" className={`absolute left-[15px] sm:left-[19px] top-6 -bottom-6 w-0.5 ${node.state === "COMPLETED" ? "bg-[#3BAA5C]" : "bg-[#D5DFF5]"}`} />}
          <span aria-hidden="true" className={`absolute left-0 top-4 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${DOT[node.state] ?? DOT.LOCKED}`}>
            {node.state === "COMPLETED" ? <Check className="w-5 h-5" strokeWidth={3} /> : node.state === "IN_PROGRESS" ? <Play className="w-4 h-4 fill-current" /> : node.state === "AVAILABLE" ? <span className="w-2.5 h-2.5 rounded-full bg-current" /> : <Lock className="w-4 h-4" />}
          </span>
          <LessonCard node={node} index={i} levels={levels} onOpen={() => onOpen(node)} onSkill={onSkill} />
        </li>
      ))}
    </ol>
  );
}

function LessonCard({ node, index, levels, onOpen, onSkill }: { node: RoadmapNode; index: number; levels: Map<string, SkillMasteryDTO["status"]>; onOpen: () => void; onSkill: (skillId: string) => void }) {
  const locked = node.state === "LOCKED";
  const name = shortLessonTitle(node.title);
  const when = lessonDay(node.title);
  const button = "shrink-0 min-h-[42px] px-4 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap";
  return (
    <div onClick={onOpen} className={`rounded-xl px-3.5 sm:px-4 py-3.5 cursor-pointer transition-colors ${CARD[node.state] ?? CARD.LOCKED}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <span className={`max-sm:hidden w-14 h-14 shrink-0 rounded-xl flex items-center justify-center ${locked ? "bg-[#EDF1F8]" : "bg-[#E9F0FF]"}`}><LessonIcon title={name} index={index} muted={locked} /></span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-slate-600">
            <span>
              <span className={`font-semibold ${locked ? "" : "text-tuklas-primary"}`}>Lesson {node.sequenceOrder}</span>
              {when && ` • ${when}`}
              {!!node.estimatedMinutes && ` • ${node.estimatedMinutes} min`}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PILL[node.state] ?? PILL.LOCKED}`}>{stateText(node)}</span>
          </p>
          <h3 className={`mt-1 text-base font-bold leading-snug ${locked ? "text-slate-600" : "text-tuklas-topbar"}`}>{name}</h3>
          {node.description && <p className={`mt-0.5 text-sm text-slate-600 leading-relaxed line-clamp-2 ${locked ? "max-sm:hidden" : ""}`}>{node.description}</p>}
        </div>
        {/* The whole card opens the lesson; the button is the same action for the keyboard and for screen readers. */}
        {node.state === "IN_PROGRESS" ? (
          <button type="button" className={`${button} bg-tuklas-primary hover:bg-tuklas-primary-hover text-white`}>Continue <ArrowRight aria-hidden="true" className="w-4 h-4" /></button>
        ) : node.state === "AVAILABLE" ? (
          <button type="button" className={`${button} border-[1.5px] border-tuklas-primary bg-white text-tuklas-primary hover:bg-tuklas-primary hover:text-white`}>Start Lesson <ArrowRight aria-hidden="true" className="w-4 h-4" /></button>
        ) : node.state === "COMPLETED" ? (
          <button type="button" className={`${button} border border-[#C9D3EA] bg-white text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary`}>Review</button>
        ) : (
          <button type="button" className={`${button} text-slate-600 hover:text-tuklas-primary hover:underline max-sm:sr-only`}><Lock aria-hidden="true" className="w-4 h-4" />How to unlock</button>
        )}
      </div>

      {!!node.skills?.length && (
        <div className={`mt-3 pt-3 border-t border-[#E8EEFB] flex flex-wrap items-center gap-2 ${locked ? "max-sm:hidden" : ""}`}>
          <span className="text-[13px] text-slate-600">Skills:</span>
          {node.skills.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={(e) => { e.stopPropagation(); onSkill(s.id); }}
              title="See your level in this skill"
              className="min-h-[34px] py-1 pl-3 pr-1.5 rounded-2xl border border-[#D9E2F5] bg-white hover:border-tuklas-primary inline-flex items-center gap-2 text-left text-[13px] font-medium leading-snug text-tuklas-topbar"
            >
              {s.title}
              <MasteryBadge level={levels.get(s.id) ?? "NOT_STARTED"} size="sm" />
            </button>
          ))}
        </div>
      )}
      {locked && !!node.lockReasons?.length && <p className="mt-2 sm:mt-3 text-[13px] text-slate-600 flex items-start gap-2 leading-snug"><Lock aria-hidden="true" className="w-3.5 h-3.5 mt-0.5 shrink-0" />{node.lockReasons[0]}</p>}
    </div>
  );
}
