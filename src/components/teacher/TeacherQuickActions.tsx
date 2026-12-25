import React from "react";
import { BookOpen, CirclePlus, Sparkles, Target, Users, Zap } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary } from "@/components/ui/styles";

export interface TeacherQuickActionsProps {
  onCreateLesson: () => void;
  onManageLessons: () => void;
  onViewStudents: () => void;
  onCreatePractice: () => void;
  onAskAI?: () => void;
  className?: string;
}

/** Shortcuts to the work a teacher does most. */
export function TeacherQuickActions({ onCreateLesson, onManageLessons, onViewStudents, onCreatePractice, onAskAI, className = "" }: TeacherQuickActionsProps) {
  const outline = `${btnOutline} max-sm:px-2! [&>svg]:w-4 [&>svg]:h-4 [&>svg]:text-tuklas-primary [&>svg]:shrink-0`;
  return (
    <Panel icon={<Zap />} title="Quick Actions" className={className}>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onCreateLesson} className={`${btnPrimary} col-span-2`}><CirclePlus className="w-4 h-4" />Create Lesson</button>
        <button type="button" onClick={onManageLessons} className={outline}><BookOpen />Manage Lessons</button>
        <button type="button" onClick={onViewStudents} className={outline}><Users />View Learners</button>
        <button type="button" onClick={onCreatePractice} className={outline}><Target />Practice Sets</button>
        {onAskAI && <button type="button" onClick={onAskAI} className={outline}><Sparkles />AI Assistant</button>}
      </div>
    </Panel>
  );
}
