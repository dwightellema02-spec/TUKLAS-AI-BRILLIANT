import React, { useEffect, useRef } from "react";

export interface TabItem<T extends string> { id: T; label: React.ReactNode }

/** Underlined tabs. On a phone the row scrolls sideways inside itself. The panel below should have id `${idBase}-panel`. */
export function Tabs<T extends string>({ items, value, onChange, label, idBase, className = "" }: { items: TabItem<T>[]; value: T; onChange: (id: T) => void; label: string; idBase: string; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  // on a narrow screen, bring the open tab into the visible part of the row (never moves the page itself)
  useEffect(() => {
    const strip = row.current;
    const tab = strip?.querySelector<HTMLElement>(`[data-tab="${value}"]`);
    if (strip && tab && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }, [value]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = items[(items.findIndex((t) => t.id === value) + step + items.length) % items.length];
    onChange(next.id);
    row.current?.querySelector<HTMLElement>(`[data-tab="${next.id}"]`)?.focus();
  };
  return (
    <div ref={row} role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`relative flex gap-1 border-b border-[#CFD9EF] overflow-x-auto no-scrollbar ${className}`}>
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            data-tab={t.id}
            aria-selected={on}
            aria-controls={`${idBase}-panel`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`shrink-0 px-3 xl:px-4 pt-2 pb-2.5 border-b-[3px] text-[15px] leading-tight whitespace-nowrap ${on ? "border-tuklas-primary text-tuklas-primary font-semibold" : "border-transparent text-slate-600 font-medium hover:text-tuklas-primary"}`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/** The part of the page that a tab shows. */
export function TabPanel({ idBase, value, children, className = "" }: { idBase: string; value: string; children: React.ReactNode; className?: string }) {
  return <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={`${idBase}-tab-${value}`} className={className}>{children}</div>;
}
