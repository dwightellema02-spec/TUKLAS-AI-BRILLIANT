import React, { ReactNode } from "react";

/** One number with its name, used in the summary rows of the teacher screens. */
export function StatTile({ label, value, children, className = "", tone = "plain", testId }: { label: ReactNode; value: ReactNode; children?: ReactNode; className?: string; tone?: "plain" | "up" | "down"; testId?: string }) {
  const color = tone === "up" ? "text-[#15803D]" : tone === "down" ? "text-[#B42318]" : "text-tuklas-topbar";
  return (
    <div data-testid={testId} className={`rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3.5 min-w-0 ${className}`}>
      <p className="text-sm xl:max-[89.9rem]:text-[13px] font-medium text-tuklas-topbar">{label}</p>
      <p className={`mt-1.5 text-xl min-[1500px]:text-[23px] font-bold leading-tight ${color}`}>{value}</p>
      {children && <div className="mt-1.5 text-sm text-slate-600 leading-snug">{children}</div>}
    </div>
  );
}
