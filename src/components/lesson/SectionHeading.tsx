import React, { ReactNode } from "react";

/** Icon and title at the top of one lesson section, with room for a control on the right. */
export function SectionHeading({ icon, tone = "text-tuklas-primary", title, note, action }: { icon: ReactNode; tone?: string; title: ReactNode; note?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
      <div className="flex items-start gap-3 min-w-0">
        <span aria-hidden="true" className={`shrink-0 mt-0.5 [&>svg]:w-6 [&>svg]:h-6 ${tone}`}>{icon}</span>
        <div className="min-w-0">
          <h2 className="text-lg sm:text-[21px] font-bold text-tuklas-topbar leading-snug">{title}</h2>
          {note && <p className="text-sm text-slate-500 leading-snug mt-0.5">{note}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
