import { findPracticeSetId } from "@/lib/practice/find-practice";
import React, { useState } from "react";
import { Target, ArrowRight } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "../SectionHeading";

export interface PracticeBlockProps {
  title?: string;
  content: string; // Description or instructions
  metadata?: string; // JSON with skillName, questionCount, difficulty, practiceSetId
  onComplete?: () => void;
  onNavigate?: (path: string) => void;
  readOnly?: boolean;
  /** The lesson this section is in, so its own practice set is opened. */
  lessonId?: string;
}

export function PracticeBlock({
  title,
  content,
  metadata,
  onComplete,
  onNavigate,
  readOnly = false,
  lessonId,
}: PracticeBlockProps) {
  const [none, setNone] = useState(false);
  let parsed: { skillName?: string; questionCount?: number; difficulty?: string; practiceSetId?: string } = {};
  if (metadata) {
    try {
      parsed = JSON.parse(metadata);
    } catch {}
  }

  const skillName = parsed.skillName || "Target MATATAG Skill";
  const questionCount = parsed.questionCount || 8;
  const handleLaunch = async () => {
    const practiceSetId = parsed.practiceSetId || (await findPracticeSetId(null, lessonId));
    if (!practiceSetId) {
      setNone(true);
      return;
    }
    if (onComplete) onComplete();
    if (onNavigate) {
      onNavigate(`/student/practice/${practiceSetId}`);
    } else {
      window.location.href = `/student/practice/${practiceSetId}`;
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Target />} title={title || "Targeted Skill Practice"} />

      <div className="text-base">
        <MathText
          content={
            content ||
            "Apply what you have learned through targeted math exercises. Solidify your understanding of integer representations and comparisons."
          }
        />
      </div>

      <dl className="grid sm:grid-cols-3 gap-3 text-[15px]">
        {[["Skill", skillName], ["Activity", `${questionCount} practice questions`], ["Standard", "DepEd MATATAG"]].map(([name, value]) => (
          <div key={name} className="rounded-xl border border-[#D9E2F5] bg-[#F5F8FF] px-4 py-3">
            <dt className="text-sm text-slate-500">{name}</dt>
            <dd className="font-semibold text-tuklas-topbar leading-snug">{value}</dd>
          </div>
        ))}
      </dl>

      {none && <p role="status" className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">Your teacher has not published a practice set yet.</p>}

      <Button variant="primary" onClick={handleLaunch} disabled={readOnly} className="min-h-[46px] px-6! text-base! font-semibold!">
        <span>Launch Practice Session</span>
        <ArrowRight className="w-[18px] h-[18px]" />
      </Button>
    </div>
  );
}
