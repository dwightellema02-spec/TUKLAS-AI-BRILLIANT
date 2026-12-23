import React, { ReactNode } from "react";

export interface Crumb { label: string; path?: string }

/** The space around a teacher or administrator page. */
export function StaffPage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="px-4 lg:px-6 xl:px-7 py-5 xl:py-7">
      <div className={`max-w-[1620px] mx-auto ${className}`}>{children}</div>
    </div>
  );
}

/** Top of a page: where it is, its title, what is beside the title, small facts below it, and the page's buttons on the right. */
export function StaffHead({ crumbs, onNavigate, title, beside, text, chips, actions }: { crumbs?: Crumb[]; onNavigate?: (path: string) => void; title: ReactNode; beside?: ReactNode; text?: ReactNode; chips?: ReactNode; actions?: ReactNode }) {
  return (
    <header>
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="You are here" className="mb-2.5 xl:mb-3 text-sm text-slate-600">
          <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-2.5 min-w-0">
                {i > 0 && <span aria-hidden="true" className="text-slate-400">/</span>}
                {c.path ? (
                  <a href={c.path} onClick={(e) => { if (!onNavigate) return; e.preventDefault(); onNavigate(c.path!); }} className="py-1 hover:text-tuklas-primary hover:underline">{c.label}</a>
                ) : (
                  <span aria-current="page" className="truncate">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-[22px] sm:text-[23px] min-[90rem]:text-[26px] font-bold text-tuklas-topbar leading-tight">{title}</h1>
            {beside}
          </div>
          {text && <p className="mt-1.5 text-[15px] text-slate-600 leading-relaxed max-w-3xl">{text}</p>}
          {chips && <div className="mt-2.5 flex flex-wrap gap-2">{chips}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </header>
  );
}

/** A small white fact under a page title, for example "15 Learners". */
export function Chip({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-white/80 border border-[#CBD5E8] text-sm font-medium text-tuklas-topbar [&>svg]:w-4 [&>svg]:h-4 [&>svg]:text-slate-500">
      {icon}
      {children}
    </span>
  );
}
