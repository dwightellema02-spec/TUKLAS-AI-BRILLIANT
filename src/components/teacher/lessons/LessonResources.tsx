import React from "react";
import { FileText, Paperclip, Plus, StickyNote, Trash2, Youtube } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { btnOutline } from "@/components/ui/styles";

const KIND: Record<string, { name: string; icon: React.ComponentType<{ className?: string }> }> = {
  YOUTUBE: { name: "YouTube video", icon: Youtube },
  PDF: { name: "PDF file", icon: FileText },
  DOCUMENT: { name: "Document", icon: FileText },
  TEACHER_NOTE: { name: "Teacher note", icon: StickyNote },
};
/** What the AI Tutor could read from a file. */
const READING: Record<string, string> = {
  EXTRACTED: "AI can read this",
  TRUNCATED: "AI can read the first part",
  NO_TEXT: "AI cannot read this (no text found)",
  FAILED: "AI cannot read this (unreadable file)",
};

/** The videos, documents and notes of a lesson. */
export function LessonResources({ resources, onAddVideo, onAddDocument, onRemove }: { resources: any[]; onAddVideo: () => void; onAddDocument: () => void; onRemove: (index: number) => void }) {
  return (
    <Panel icon={<Paperclip />} title={`Videos and Files (${resources.length})`}>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={onAddVideo} className={btnOutline}><Plus className="w-4 h-4" />Add Video</button>
        <button type="button" onClick={onAddDocument} className={btnOutline}><Plus className="w-4 h-4" />Add Document</button>
      </div>
      {resources.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Nothing added yet. Learners can watch the video, and the AI Tutor uses documents and notes to help them.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[#E8EEFB]">
          {resources.map((r, i) => {
            const kind = KIND[r.type] ?? { name: "File", icon: FileText };
            const Icon = kind.icon;
            const readable = r.extractionStatus === "EXTRACTED" || r.extractionStatus === "TRUNCATED";
            return (
              <li key={r.id || i} className="flex items-start gap-3 py-3 last:pb-0">
                <Icon aria-hidden="true" className="mt-0.5 w-5 h-5 shrink-0 text-tuklas-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-tuklas-topbar leading-snug wrap-anywhere">{r.title}</p>
                  <p className="mt-0.5 text-[13px] text-slate-600">{kind.name}</p>
                  {r.notes && <p className="mt-0.5 text-sm text-slate-700 line-clamp-2">{r.notes}</p>}
                  {(r.type === "PDF" || r.type === "DOCUMENT" || r.type === "TEACHER_NOTE") && (
                    <span title={r.extractionError || undefined} className={`mt-1.5 inline-block rounded-full px-2.5 py-1 text-xs font-semibold leading-tight ${readable ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEF3C7] text-[#92400E]"}`}>{READING[r.extractionStatus] ?? "Not processed"}</span>
                  )}
                </div>
                <button type="button" onClick={() => { if (window.confirm(`Remove "${r.title}" from this lesson?`)) onRemove(i); }} aria-label={`Remove ${r.title}`} title="Remove" className="-mr-1.5 -mt-1 shrink-0 w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#FEF3F2] hover:text-[#B42318]"><Trash2 className="w-[18px] h-[18px]" /></button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
