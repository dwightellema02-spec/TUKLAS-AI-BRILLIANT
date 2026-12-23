import React from "react";
import { ArrowRight, BookOpen, Check, Lock } from "lucide-react";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { LessonIcon } from "@/components/dashboard/LessonIcon";
import { shortLessonTitle } from "@/lib/lessons/lesson-title";

export interface PathNode {
  lessonId: string;
  title: string;
  state: "COMPLETED" | "IN_PROGRESS" | "AVAILABLE" | "LOCKED" | string;
  progressPercentage?: number;
  sequenceOrder?: number;
}

const SHOWN = 5;
/** On a card too narrow for five tiles, the fifth is left out instead of being cut off. "View All" shows every lesson. */
const LAST = "lg:@max-[660px]:hidden";

/** The five lessons around the one the learner is on. */
export function windowAround(nodes: PathNode[], size = SHOWN): Array<{ node: PathNode; index: number }> {
  const all = nodes.map((node, index) => ({ node, index }));
  if (all.length <= size) return all;
  let at = nodes.findIndex((n) => n.state === "IN_PROGRESS");
  if (at < 0) at = nodes.findIndex((n) => n.state === "AVAILABLE");
  if (at < 0) at = nodes.length - 1;
  const from = Math.min(Math.max(0, at - 2), all.length - size);
  return all.slice(from, from + size);
}

const STATE_TEXT: Record<string, string> = { COMPLETED: "completed", IN_PROGRESS: "in progress", AVAILABLE: "ready to start", LOCKED: "locked" };

/** "My Learning Path": connected lesson tiles. A locked tile opens the full path, which says what to finish first. */
export function LearningPathStrip({ nodes, onOpenLesson, onViewAll }: { nodes: PathNode[] | null; onOpenLesson: (id: string) => void; onViewAll: () => void }) {
  const shown = windowAround(nodes ?? []);
  return (
    <Panel icon={<BookOpen />} title="My Learning Path" action={<PanelLink onClick={onViewAll}>View All</PanelLink>} className="@container h-full">
      {nodes === null ? (
        <p className="text-sm text-slate-500 py-8 text-center">Loading your lessons…</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">No lessons are published yet.</p>
      ) : (
        <ol className="flex items-stretch gap-1.5 2xl:gap-2.5 overflow-x-auto pt-3 pb-1 -mx-1 px-1" aria-label="Lessons around where you are now">
          {shown.map(({ node, index }, i) => {
            const locked = node.state === "LOCKED";
            const active = node.state === "IN_PROGRESS";
            const ready = node.state === "AVAILABLE";
            const done = node.state === "COMPLETED";
            const n = node.sequenceOrder ?? index + 1;
            return (
              <React.Fragment key={node.lessonId}>
                {i > 0 && (
                  <li aria-hidden="true" className={`flex items-center shrink-0 text-tuklas-accent-blue ${i === SHOWN - 1 ? LAST : ""}`}>
                    <ArrowRight className="w-4 h-4 2xl:w-5 2xl:h-5" />
                  </li>
                )}
                <li className={`flex-1 min-w-[112px] sm:min-w-[104px] ${i === SHOWN - 1 ? LAST : ""}`}>
                  <button
                    type="button"
                    onClick={() => (locked ? onViewAll() : onOpenLesson(node.lessonId))}
                    aria-label={`Lesson ${n}, ${node.title}, ${STATE_TEXT[node.state] ?? node.state}`}
                    title={node.title}
                    className={`relative w-full h-full rounded-xl border px-2 pt-4 pb-3 flex flex-col items-center text-center transition-colors ${
                      active ? "border-2 border-tuklas-accent-blue bg-white" : ready ? "border-2 border-dashed border-[#9DB9F2] bg-white hover:border-tuklas-accent-blue" : "border-[#D5DFF5] bg-[#F5F8FF] hover:border-tuklas-accent-blue/60"
                    }`}
                  >
                    {done && (
                      <span aria-hidden="true" className="absolute -top-2.5 -right-1 w-6 h-6 rounded-full bg-[#3BAA5C] text-white flex items-center justify-center ring-2 ring-white">
                        <Check className="w-4 h-4" strokeWidth={3} />
                      </span>
                    )}
                    {(active || ready) && (
                      <span aria-hidden="true" className={`absolute -top-3 right-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${active ? "bg-tuklas-accent-blue text-white" : "bg-[#DCE8FF] text-tuklas-primary"}`}>
                        {active ? "In Progress" : "Ready"}
                      </span>
                    )}
                    {locked && <Lock aria-hidden="true" className="absolute top-2 right-2 w-4 h-4 text-slate-500" />}
                    <span className="h-12 flex items-center justify-center">
                      <LessonIcon title={shortLessonTitle(node.title)} index={index} muted={locked} />
                    </span>
                    <span className={`mt-1.5 text-xs ${locked ? "text-slate-500" : "text-tuklas-primary"}`}>Lesson {n}</span>
                    <span className={`text-[13px] font-semibold leading-tight line-clamp-2 ${locked ? "text-slate-600" : "text-tuklas-topbar"}`}>{shortLessonTitle(node.title)}</span>
                  </button>
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
