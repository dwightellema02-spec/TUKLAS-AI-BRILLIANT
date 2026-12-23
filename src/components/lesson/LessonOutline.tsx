import React, { useEffect, useRef } from "react";
import { CheckCircle2, X } from "lucide-react";
import { sectionType } from "@/lib/lessons/section-types";

/** Every section of the lesson by name, in a panel that slides over the page. */
export function LessonOutline({ sections, active, done, answered, onJump, onClose }: { sections: Array<{ id: string; type: string; title?: string }>; active: number; done: string[]; answered: number; onJump: (index: number) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Lesson outline" className="fixed inset-0 z-50">
      <button type="button" tabIndex={-1} aria-label="Close the outline" onClick={onClose} className="absolute inset-0 w-full bg-slate-900/40" />
      <div className="absolute inset-y-0 right-0 w-[360px] max-w-[88vw] bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E8EEFB]">
          <h2 className="text-lg font-bold text-tuklas-topbar">Lesson Outline</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-[#F1F5FD] hover:text-tuklas-topbar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <ol className="flex-1 overflow-y-auto p-3 space-y-1">
          {sections.map((s, i) => {
            const isActive = i === active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onJump(i)}
                  aria-current={isActive ? "step" : undefined}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border ${isActive ? "bg-[#EAF1FE] border-[#A9C3F7]" : "border-transparent hover:bg-[#F5F8FF]"}`}
                >
                  <span aria-hidden="true" className={`w-7 h-7 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${isActive ? "bg-tuklas-primary text-white" : "bg-[#E7EEFD] text-tuklas-primary"}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-tuklas-topbar leading-snug">{s.title || sectionType(s.type).name}</span>
                    {s.title && <span className="block text-sm text-slate-500">{sectionType(s.type).name}</span>}
                  </span>
                  {done.includes(s.id) && <CheckCircle2 aria-label="Done" className="w-5 h-5 text-[#16A34A] shrink-0" />}
                </button>
              </li>
            );
          })}
        </ol>
        <dl className="px-5 py-4 border-t border-[#E8EEFB] text-sm text-slate-600 space-y-1">
          <div className="flex justify-between"><dt>Completed:</dt><dd className="font-semibold text-tuklas-topbar">{Math.min(done.length, sections.length)} / {sections.length} sections</dd></div>
          <div className="flex justify-between"><dt>Checkpoints:</dt><dd className="font-semibold text-tuklas-topbar">{answered} recorded</dd></div>
        </dl>
      </div>
    </div>
  );
}
