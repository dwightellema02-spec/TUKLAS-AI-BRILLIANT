import React, { useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useDismiss } from "@/components/shared/shell/useDismiss";

export interface BellItem {
  id: string;
  title: string;
  detail?: string;
  onOpen: () => void;
}

/** The bell lists things that are waiting right now (it is a to-do list from live data, not a log of messages). */
export function NotificationBell({ items, tone = "light", heading = "Waiting for you", emptyText = "Nothing is waiting for you." }: { items: BellItem[]; tone?: "light" | "dark"; heading?: string; emptyText?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, () => setOpen(false));
  const dark = tone === "dark";
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={items.length > 0 ? `Notifications: ${items.length} waiting` : "Notifications: nothing waiting"}
        className={`relative flex items-center justify-center rounded-full ${dark ? "w-9 h-9 text-white hover:bg-white/10" : "w-10 h-10 xl:w-11 xl:h-11 bg-white text-tuklas-topbar border border-[#DDE4F5] hover:border-tuklas-primary/50"}`}
      >
        <Bell className="w-5 h-5" />
        {items.length > 0 && (
          <span aria-hidden="true" className={`absolute ${dark ? "top-0 right-0" : "-top-0.5 -right-0.5"} min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold leading-[17px] text-center`}>
            {items.length > 9 ? "9+" : items.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[290px] sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-xl border border-slate-200 shadow-lg z-50 overflow-hidden text-left">
          <p className="px-4 py-3 text-sm font-bold text-tuklas-topbar border-b border-slate-100">{heading}</p>
          {items.length === 0 ? (
            <p className="px-4 py-5 text-sm text-slate-500">{emptyText}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {items.map((it) => (
                <li key={it.id}>
                  <button type="button" onClick={() => { setOpen(false); it.onOpen(); }} className="w-full text-left px-4 py-3 hover:bg-slate-50">
                    <span className="block text-sm font-semibold text-slate-900">{it.title}</span>
                    {it.detail && <span className="block text-xs text-slate-500 mt-0.5">{it.detail}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
