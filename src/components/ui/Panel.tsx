import React, { ReactNode } from "react";

/** The white card with an icon and a title that every signed-in screen is built from. */
export function Panel({
  icon,
  title,
  action,
  children,
  className = "",
  bodyClassName = "",
  id,
  testId,
  headingLevel = 2,
}: {
  icon?: ReactNode;
  title?: ReactNode;
  /** Shown on the right of the title: a link, a pill or a button. */
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
  testId?: string;
  headingLevel?: 2 | 3;
}) {
  const H = headingLevel === 3 ? "h3" : "h2";
  return (
    <section id={id} data-testid={testId} className={`bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5 min-w-0 ${id ? "scroll-mt-24" : ""} ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 mb-3">
          <H className="flex items-center gap-2.5 text-[17px] sm:text-lg font-bold text-tuklas-topbar leading-tight min-w-0">
            {icon && <span className="text-tuklas-topbar shrink-0 [&>svg]:w-[22px] [&>svg]:h-[22px]">{icon}</span>}
            <span className="min-w-0">{title}</span>
          </H>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/** "View All →" style link used at the right of a card title. */
export function PanelLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-sm font-semibold text-tuklas-accent-blue hover:underline whitespace-nowrap py-1">
      {children} <span aria-hidden="true">→</span>
    </button>
  );
}
