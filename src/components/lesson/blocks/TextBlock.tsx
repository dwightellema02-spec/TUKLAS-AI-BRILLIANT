import React from "react";
import { BookOpen } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { SectionHeading } from "../SectionHeading";

export interface TextBlockProps {
  title?: string;
  content: string;
}

export function TextBlock({ title, content }: TextBlockProps) {
  return (
    <div className="space-y-4">
      {title && <SectionHeading icon={<BookOpen />} title={title} />}
      <div className="text-base sm:text-[17px] leading-relaxed">
        <MathText content={content} />
      </div>
    </div>
  );
}
