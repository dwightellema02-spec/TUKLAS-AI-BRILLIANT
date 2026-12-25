import React, { useState } from "react";
import { Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { SectionHeading } from "../SectionHeading";

export interface HintBlockProps {
  title?: string;
  content: string; // The hint guidance text
}

export function HintBlock({ title, content }: HintBlockProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
      <SectionHeading
        icon={<Lightbulb />}
        tone="text-[#D97706]"
        title={title || "Need help thinking about this concept?"}
        action={
          <button type="button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-amber-400 bg-white text-sm font-semibold text-amber-900 hover:bg-amber-100">
            <span>{isOpen ? "Hide Hint" : "Show Hint"}</span>
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        }
      />
      {isOpen && (
        <div className="mt-4 pt-4 border-t border-amber-200 text-base">
          <MathText content={content} className="text-slate-800" />
        </div>
      )}
    </div>
  );
}
