import React, { ReactNode } from "react";
import { Lock } from "lucide-react";

/** One line of the settings: a name, what it does, and its control on the right (below the text on a phone when `stack` is set). `locked`: a rule that is always on, with the reason. */
export function SettingRow({ title, text, children, stack = false, locked }: { title: ReactNode; text: ReactNode; children?: ReactNode; stack?: boolean; locked?: string }) {
  return (
    <div className={`py-3 first:pt-0 last:pb-0 flex gap-x-6 gap-y-2 ${stack ? "flex-col lg:flex-row lg:items-center" : "items-center"} justify-between`}>
      <div className="min-w-0">
        <h4 className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{title}</h4>
        <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">{text}{locked && <span className="sm:hidden"> ({locked})</span>}</p>
      </div>
      {locked && <LockedOn note={locked} />}
      {children && <div className="shrink-0 min-w-0 max-w-full">{children}</div>}
    </div>
  );
}

/** It looks like a switch that cannot be moved, with the reason beside it (on a phone the reason is under the title). */
function LockedOn({ note }: { note: string }) {
  return (
    <span className="shrink-0 flex items-center gap-2.5 text-sm text-slate-600">
      <span className="hidden sm:inline">({note})</span>
      <span aria-hidden="true" className="relative shrink-0 w-[42px] h-6 rounded-full bg-[#9AA6C0]">
        <span className="absolute top-[3px] left-[21px] w-[18px] h-[18px] rounded-full bg-white flex items-center justify-center"><Lock className="w-2.5 h-2.5 text-slate-500" /></span>
      </span>
    </span>
  );
}

/** A rule of the platform that teachers can read but not change. */
export function FixedValue({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center min-h-[42px] rounded-lg border border-[#D9E2F5] bg-[#F5F8FF] px-3.5 py-2 text-sm text-tuklas-topbar leading-snug">{children}</span>;
}
