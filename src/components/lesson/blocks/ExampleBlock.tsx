import React, { useState } from "react";
import { Eye, EyeOff, CheckCircle2, ListChecks } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { Button } from "@/components/ui/Button";
import { readExample, stepText } from "@/lib/lesson/example";
import { SectionHeading } from "../SectionHeading";

export interface ExampleBlockProps {
  title?: string;
  content: string; // Plain markdown or formatted with Problem, Steps, Answer
  metadata?: string; // JSON with problem, steps[], answer
}

export function ExampleBlock({ title, content, metadata }: ExampleBlockProps) {
  const [showAnswer, setShowAnswer] = useState(false);

  const { problem, steps: allSteps, answer } = readExample(content, metadata);
  const steps = allSteps.map(stepText).filter((s) => s.trim());

  return (
    <div className="space-y-4">
      {title && <SectionHeading icon={<ListChecks />} title={title} />}

      <div className="rounded-xl bg-[#F5F8FF] border border-[#D9E2F5] px-4 sm:px-5 py-4">
        <h3 className="text-sm font-bold text-tuklas-primary mb-1">Problem</h3>
        <div className="text-base sm:text-[17px] font-medium">
          <MathText content={problem || content} className="text-tuklas-topbar" />
        </div>
      </div>

      {steps.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-tuklas-primary mb-2.5">Step by step</h3>
          <ol className="space-y-3">
            {steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-[15px] sm:text-base">
                <span aria-hidden="true" className="w-7 h-7 rounded-full bg-[#E1EBFE] text-tuklas-primary font-bold text-sm flex items-center justify-center shrink-0">{idx + 1}</span>
                <div className="flex-1 min-w-0 pt-0.5">
                  <MathText content={step} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {answer && (
        <div className="rounded-xl border border-[#D9E2F5] px-4 sm:px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] text-slate-600">Work through the steps first, then check the answer.</p>
            <Button variant="outline" onClick={() => setShowAnswer(!showAnswer)} aria-expanded={showAnswer}>
              {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showAnswer ? "Hide Answer" : "Reveal Answer"}</span>
            </Button>
          </div>
          {showAnswer && (
            <div className="mt-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="font-semibold text-base sm:text-[17px] min-w-0">
                <MathText content={answer} className="text-tuklas-topbar" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
