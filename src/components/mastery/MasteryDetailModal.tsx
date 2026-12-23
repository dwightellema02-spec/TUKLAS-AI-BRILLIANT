import React, { ReactNode, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { DifficultyBars, MasteryHistory, MasteryNumbers, MasterySummary, QuestionTypeResults, day, hasDifficulty, hasQuestionTypes } from "@/components/mastery/MasteryEvidence";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";

interface MasteryDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  mastery: SkillMasteryDTO | null;
  onRecalculate?: (skillId: string) => Promise<void>;
  isTeacherView?: boolean;
}

/** The evidence behind one skill's mastery level, in a window over the page. */
export function MasteryDetailModal({ isOpen, onClose, mastery, onRecalculate, isTeacherView = false }: MasteryDetailModalProps) {
  const [recalculating, setRecalculating] = useState(false);
  if (!isOpen || !mastery) return null;

  const recalculate = async () => {
    if (!onRecalculate) return;
    setRecalculating(true);
    try {
      await onRecalculate(mastery.skillId);
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <Dialog
      wide
      title={<span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">{mastery.skillTitle}<MasteryBadge level={mastery.status} /></span>}
      text={mastery.lessonTitle ? `Lesson: ${mastery.lessonTitle}` : undefined}
      onClose={onClose}
      footer={
        <>
          <p className="mr-auto self-center text-[13px] text-slate-500">Last checked {day(mastery.lastEvaluatedAt)}{isTeacherView ? ` • Rules ${mastery.masteryVersion}` : ""}</p>
          {onRecalculate && (
            <button type="button" onClick={recalculate} disabled={recalculating} className={btnOutline}>
              <RotateCcw aria-hidden="true" className={`w-4 h-4 ${recalculating ? "animate-spin" : ""}`} />
              {recalculating ? "Checking again…" : "Check Again"}
            </button>
          )}
          <button type="button" onClick={onClose} className={btnPrimary}>Done</button>
        </>
      }
    >
      <div className="space-y-5">
        <MasterySummary mastery={mastery} />
        <MasteryNumbers mastery={mastery} />
        {hasDifficulty(mastery) && <Part title="Results by Question Level"><DifficultyBars mastery={mastery} /></Part>}
        {hasQuestionTypes(mastery) && <Part title="Results by Question Type"><QuestionTypeResults mastery={mastery} /></Part>}
        <Part title="How the Level Changed"><MasteryHistory mastery={mastery} /></Part>
      </div>
    </Dialog>
  );
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-2.5 text-[15px] font-bold text-tuklas-topbar">{title}</h3>
    {children}
  </section>
);
