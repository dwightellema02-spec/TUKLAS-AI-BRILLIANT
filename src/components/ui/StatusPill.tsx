import React from "react";

/** The five steps a lesson, a question or a practice set goes through, in plain words. */
export const CONTENT_STATUS: Record<string, { label: string; pill: string }> = {
  DRAFT: { label: "Draft", pill: "bg-[#E8ECF4] text-slate-700" },
  REVIEW: { label: "In Review", pill: "bg-[#FEF3C7] text-[#92400E]" },
  APPROVED: { label: "Approved", pill: "bg-[#DDE9FE] text-[#1E40AF]" },
  PUBLISHED: { label: "Published", pill: "bg-[#DCFCE7] text-[#166534]" },
  ARCHIVED: { label: "Archived", pill: "bg-white text-slate-600 border border-[#C9D3EA]" },
};

export const statusLabel = (status: string) => CONTENT_STATUS[status]?.label ?? status;

export function StatusPill({ status, className = "" }: { status: string; className?: string }) {
  return <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap ${CONTENT_STATUS[status]?.pill ?? "bg-[#E8ECF4] text-slate-700"} ${className}`}>{statusLabel(status)}</span>;
}
