import React, { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { PageBar } from "@/components/shared/shell/PageBar";
import { sectionType } from "@/lib/lessons/section-types";

/** The top bar of a lesson: the way back, where the lesson is, and one step per section. The steps scroll sideways when they do not fit. */
export function LessonBar({ place, sections, active, done, onBack, onJump }: { place: string; sections: Array<{ id: string; type: string }>; active: number; done: string[]; onBack: () => void; onJump: (index: number) => void }) {
  const strip = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const box = strip.current;
    const step = box?.children[active] as HTMLElement | undefined;
    if (box && step) box.scrollTo({ left: step.offsetLeft - (box.clientWidth - step.offsetWidth) / 2, behavior: "smooth" });
  }, [active, sections.length]);

  return (
    <PageBar>
      <div className="flex items-center gap-3 text-[15px] lg:text-[17px] leading-tight min-w-0">
        <button type="button" onClick={onBack} className="shrink-0 inline-flex items-center gap-2 py-1 font-semibold text-tuklas-primary hover:underline">
          <ArrowLeft aria-hidden="true" className="w-[18px] h-[18px]" />
          <span><span className="max-sm:sr-only">Back to </span>Learning Path</span>
        </button>
        <span aria-hidden="true" className="w-px h-5 bg-[#C9D3EA] shrink-0" />
        <span className="font-medium text-tuklas-topbar truncate">{place}</span>
      </div>
      <ol
        ref={strip}
        aria-label="Lesson sections"
        className="relative mt-1 -mb-1 py-1 pr-7 flex overflow-x-auto no-scrollbar [mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent)]"
      >
        {sections.map((s, i) => {
          const isDone = done.includes(s.id);
          const isActive = i === active;
          return (
            <li key={s.id} className="flex items-center shrink-0">
              {i > 0 && <span aria-hidden="true" className="w-4 lg:w-5 h-px bg-[#B9CBF3]" />}
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={isActive ? "step" : undefined}
                className={`h-[28px] px-3 rounded-full border text-[13px] lg:text-sm whitespace-nowrap ${
                  isActive
                    ? "bg-[#DDE9FE] border-[#A9C3F7] text-tuklas-topbar font-semibold"
                    : isDone
                      ? "bg-[#E3F9E9] border-[#A6E0B8] text-[#14532D] font-medium hover:bg-[#D3F3DC]"
                      : "bg-white border-[#C9D3EA] text-slate-600 font-medium hover:border-tuklas-primary hover:text-tuklas-primary"
                }`}
              >
                Section {i + 1}: {sectionType(s.type).name}
                {isDone && <> (<span aria-hidden="true">✓</span><span className="sr-only">done</span>)</>}
                {isActive && !isDone && " (Active)"}
              </button>
            </li>
          );
        })}
      </ol>
    </PageBar>
  );
}
