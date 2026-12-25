import React, { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useDismiss } from "@/components/shared/shell/useDismiss";
import { btnLink } from "@/components/ui/styles";

export interface MenuAction { label: string; ariaLabel?: string; onSelect: () => void; danger?: boolean }

/** "More" with the less common actions of one row. */
export function MoreMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((v) => !v)} className={btnLink}>More<ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} /></button>
      {open && (
        <div role="menu" aria-label={label} className="absolute right-0 top-full mt-1 z-30 w-52 rounded-xl border border-[#D9E2F5] bg-white p-1.5 shadow-lg">
          {actions.map((a) => (
            <button key={a.label} type="button" role="menuitem" aria-label={a.ariaLabel} onClick={() => { setOpen(false); a.onSelect(); }} className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium ${a.danger ? "text-[#B42318] hover:bg-[#FEF3F2]" : "text-slate-700 hover:bg-[#F1F5FE] hover:text-tuklas-primary"}`}>{a.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
