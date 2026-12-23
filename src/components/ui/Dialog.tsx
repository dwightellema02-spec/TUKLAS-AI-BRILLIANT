import React, { ReactNode, useEffect, useRef } from "react";
import { X } from "lucide-react";

/** A window over the page. Escape, the X and the dimmed background close it; the page behind does not scroll while it is open. */
export function Dialog({ title, text, onClose, children, footer, wide = false, testId, closeLabel = "Close" }: { title: ReactNode; text?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean; testId?: string; closeLabel?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !box.current) return;
      // Tab stays inside the window
      const stops = [...box.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])")].filter((el) => el.offsetParent !== null);
      if (stops.length === 0) return;
      const first = stops[0], last = stops[stops.length - 1];
      if (!box.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = scroll; before?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-slate-900/55" onClick={onClose} />
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="dialog-title" data-testid={testId} className={`relative w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[calc(100dvh-24px)] sm:max-h-[88dvh] flex flex-col bg-white rounded-2xl shadow-2xl`}>
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3">
          <div className="min-w-0">
            <h2 id="dialog-title" className="text-lg font-bold text-tuklas-topbar leading-snug">{title}</h2>
            {text && <p className="mt-1 text-sm text-slate-600 leading-relaxed">{text}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="shrink-0 -mr-1.5 -mt-1 w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"><X className="w-5 h-5" /></button>
        </div>
        <div className="px-5 sm:px-6 pb-5 overflow-y-auto min-h-0">{children}</div>
        {footer && <div className="px-5 sm:px-6 py-4 border-t border-[#E8EEFB] flex flex-wrap justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  );
}
