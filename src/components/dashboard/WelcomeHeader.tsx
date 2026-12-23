import React from "react";
import { Award, Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface WelcomeHeaderProps {
  studentName: string;
  gradeLevel?: number;
  subject?: string;
  term?: string;
  onOpenLearningPath: () => void;
  onOpenPracticeHistory: () => void;
  onAskAI: () => void;
}

export function WelcomeHeader({
  studentName,
  gradeLevel = 7,
  subject = "Mathematics",
  term = "Term 1",
  onOpenLearningPath,
  onOpenPracticeHistory,
  onAskAI,
}: WelcomeHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl mb-8 shadow-card bg-gradient-to-r from-[#1B4DAA] via-[#2A64C8] to-[#5B8FE0] text-white">
      <img src="/images/banner-students-right.png" alt="" aria-hidden="true" className="hidden md:block absolute right-0 bottom-0 h-full w-auto max-w-[44%] object-cover object-left pointer-events-none" />
      <img src="/images/banner-students-mobile-right.png" alt="" aria-hidden="true" className="md:hidden absolute right-0 bottom-0 h-full w-auto max-w-[45%] object-contain object-right-bottom pointer-events-none" />
      <div className="relative z-10 p-5 sm:p-8 max-w-[60%] md:max-w-[50%]">
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
          Welcome back, {studentName}! <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-sm sm:text-base font-semibold text-blue-50">Discover. Learn. Grow.</p>
        <p className="mt-2 text-[11px] sm:text-xs text-blue-100">
          Grade {gradeLevel} {subject} • DepEd MATATAG ({term})
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenPracticeHistory}
            className="gap-2 text-xs bg-white/95 border-white text-slate-800 hover:bg-white"
          >
            <Award className="w-4 h-4 text-amber-500" />
            <span>Practice History</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenLearningPath}
            className="gap-2 text-xs bg-white/95 border-white text-slate-800 hover:bg-white"
          >
            <Compass className="w-4 h-4 text-teal-600" />
            <span>Learning Path</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onAskAI}
            className="gap-2 text-xs bg-tuklas-navy-btn text-white hover:bg-tuklas-topbar border border-white/20"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Ask Tuklas AI</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
