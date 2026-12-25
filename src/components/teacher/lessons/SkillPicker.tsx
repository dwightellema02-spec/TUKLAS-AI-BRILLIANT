import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { groupSkillsByUnit } from "@/lib/curriculum/skill-label";

/** The skills a lesson teaches, grouped by unit. The lesson's own unit and units with a chosen skill start open. */
export function SkillPicker({ skills, chosen, onToggle, unitId }: { skills: any[]; chosen: string[]; onToggle: (skillId: string) => void; unitId?: string }) {
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const groups = groupSkillsByUnit(skills);
  if (groups.length === 0) return <p className="text-sm text-slate-600">No skills yet. Add them to a unit on the Curriculum page.</p>;
  return (
    <div className="space-y-2.5">
      {groups.map((g) => {
        const count = g.skills.filter((s) => chosen.includes(s.id)).length;
        const open = opened[g.key] ?? (g.key === unitId || count > 0 || groups.length === 1);
        return (
          <div key={g.key} data-testid="skill-group" className="rounded-xl border border-[#D9E2F5] overflow-hidden">
            <button type="button" aria-expanded={open} onClick={() => setOpened({ ...opened, [g.key]: !open })} className="w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-3 bg-[#F5F8FF] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tuklas-primary">
              <span className="min-w-0 text-sm font-semibold text-tuklas-topbar leading-snug">{g.label}</span>
              <span className="shrink-0 flex items-center gap-2 text-[13px] text-slate-600">{count > 0 && <span className="font-semibold text-tuklas-primary">{count} chosen</span>}<ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} /></span>
            </button>
            {open && (
              <div className="divide-y divide-[#E8EEFB] border-t border-[#D9E2F5]">
                {g.skills.map((s) => (
                  <label key={s.id} className={`flex items-start gap-2.5 px-3.5 py-2.5 text-sm cursor-pointer ${chosen.includes(s.id) ? "bg-[#F1F5FE] font-semibold text-tuklas-topbar" : "text-slate-800 hover:bg-[#F8FAFF]"}`}>
                    <input type="checkbox" checked={chosen.includes(s.id)} onChange={() => onToggle(s.id)} className="mt-px w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />
                    <span className="min-w-0 leading-snug">{s.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
