import React, { ReactNode, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

export const PAGE_BAR_SLOT = "learner-page-bar";

/**
 * What a learner page shows in the top bar (title, back link, steps). Inside the learner layout it is drawn in the bar
 * itself, next to the bell; anywhere else (a teacher or a guest opening the page) it is an ordinary strip above the page.
 */
export function PageBar({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null | undefined>(undefined);
  useLayoutEffect(() => setSlot(document.getElementById(PAGE_BAR_SLOT)), []);
  if (slot === undefined) return null;
  if (slot) return createPortal(children, slot);
  return <div className="bg-white border-b border-[#DCE3F3] px-4 sm:px-6 py-3">{children}</div>;
}

/** The usual bar content: a small line above a page title. */
export function PageBarTitle({ over, title, heading = false }: { over?: ReactNode; title: ReactNode; heading?: boolean }) {
  const cls = "text-lg lg:text-2xl font-bold text-tuklas-topbar leading-tight truncate";
  return (
    <div className="min-w-0">
      {over && <p className="text-xs lg:text-[15px] text-slate-500 leading-snug truncate">{over}</p>}
      {heading ? <h1 className={cls}>{title}</h1> : <p className={cls}>{title}</p>}
    </div>
  );
}
