import React from "react";
import { Award, CheckCircle2 } from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export interface SummaryBlockProps {
  title?: string;
  content: string; // Bullet points or text
}

export function SummaryBlock({ title, content }: SummaryBlockProps) {
  return (
    <div className="rounded-xl bg-tuklas-sidebar text-white p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Award aria-hidden="true" className="w-7 h-7 text-tuklas-gold shrink-0" />
        <div>
          <p className="text-sm text-blue-200">Lesson recap</p>
          <h2 className="text-lg sm:text-[21px] font-bold leading-snug">{title || "What You Learned"}</h2>
        </div>
      </div>
      {/* Bold words and bullets are dark in MathText because it is made for white cards. */}
      <div className="text-base [&_strong]:text-white! [&_.text-blue-500]:text-tuklas-gold!">
        <MathText content={content} className="text-blue-50!" />
      </div>
      <p className="pt-3 border-t border-white/15 flex items-center gap-2 text-sm text-blue-100">
        <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-tuklas-gold shrink-0" />
        You have reached the end of the lesson sections.
      </p>
    </div>
  );
}
