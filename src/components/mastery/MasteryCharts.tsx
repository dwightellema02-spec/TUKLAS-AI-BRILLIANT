import React, { useState } from "react";
import type { MasteryLevel } from "@/lib/mastery/mastery-types";
import { MASTERY_ORDER, MASTERY_STYLE } from "@/lib/mastery/mastery-style";

export type MasteryCounts = Record<MasteryLevel, number>;

export const countLevels = (levels: MasteryLevel[]): MasteryCounts =>
  levels.reduce((n, l) => ({ ...n, [l]: n[l] + 1 }), { MASTERED: 0, PROFICIENT: 0, DEVELOPING: 0, LEARNING: 0, NOT_STARTED: 0 } as MasteryCounts);

const skills = (n: number) => `${n} ${n === 1 ? "Skill" : "Skills"}`;
const share = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

function Dot({ level }: { level: MasteryLevel }) {
  return <span aria-hidden="true" className="inline-block w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: MASTERY_STYLE[level].color }} />;
}

/** One bar for all skills, split by level, with the counts named under it. */
export function MasteryBar({ counts }: { counts: MasteryCounts }) {
  const total = MASTERY_ORDER.reduce((n, l) => n + counts[l], 0);
  const text = MASTERY_ORDER.map((l) => `${MASTERY_STYLE[l].label} ${counts[l]}`).join(", ");
  return (
    <div>
      <div role="img" aria-label={`Skills by level: ${text}`} className="flex gap-[3px] h-2.5 rounded-full overflow-hidden bg-slate-100">
        {MASTERY_ORDER.filter((l) => counts[l] > 0).map((l) => (
          <span key={l} title={`${MASTERY_STYLE[l].label}: ${skills(counts[l])} (${share(counts[l], total)}%)`} className="h-full" style={{ width: `${(counts[l] / total) * 100}%`, backgroundColor: MASTERY_STYLE[l].color }} />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-7 gap-y-1.5">
        {MASTERY_ORDER.map((l) => (
          <li key={l} className="flex items-center gap-2 text-sm text-slate-700">
            <Dot level={l} />
            <span>{MASTERY_STYLE[l].label} <span className="whitespace-nowrap">({skills(counts[l])} • {share(counts[l], total)}%)</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const R = 60, HOLE = 33, C = 64;
const at = (r: number, turn: number) => [C + r * Math.sin(turn * 2 * Math.PI), C - r * Math.cos(turn * 2 * Math.PI)].map((v) => v.toFixed(3)).join(" ");

/** The same split as a ring. Pointing at a part (or moving to it with the keyboard) shows its number in the middle. */
export function MasteryDonut({ counts }: { counts: MasteryCounts }) {
  const [on, setOn] = useState<MasteryLevel | null>(null);
  const total = MASTERY_ORDER.reduce((n, l) => n + counts[l], 0);
  let from = 0;
  const parts = MASTERY_ORDER.filter((l) => counts[l] > 0).map((l) => {
    const start = from;
    from += counts[l] / total;
    return { l, start, end: from };
  });
  return (
    <div className="@container">
      <div className="flex items-center gap-x-4 @[350px]:gap-x-6">
        <svg viewBox="0 0 128 128" className="w-[120px] h-[120px] @[350px]:w-[132px] @[350px]:h-[132px] shrink-0" role="group" aria-label="Skills by mastery level">
          {total === 0 && <circle cx={C} cy={C} r={(R + HOLE) / 2} fill="none" stroke="#E2E8F0" strokeWidth={R - HOLE} />}
          {parts.map(({ l, start, end }) => {
            const label = `${MASTERY_STYLE[l].label}: ${skills(counts[l])}, ${share(counts[l], total)}%`;
            const common = {
              tabIndex: 0, role: "img", "aria-label": label,
              onPointerEnter: () => setOn(l), onPointerLeave: () => setOn(null), onFocus: () => setOn(l), onBlur: () => setOn(null),
              className: "outline-none transition-opacity", opacity: on && on !== l ? 0.45 : 1,
            };
            if (end - start > 0.9999) return <circle key={l} {...common} cx={C} cy={C} r={(R + HOLE) / 2} fill="none" stroke={MASTERY_STYLE[l].color} strokeWidth={R - HOLE} />;
            const big = end - start > 0.5 ? 1 : 0;
            return <path key={l} {...common} fill={MASTERY_STYLE[l].color} stroke="#fff" strokeWidth={2} d={`M ${at(R, start)} A ${R} ${R} 0 ${big} 1 ${at(R, end)} L ${at(HOLE, end)} A ${HOLE} ${HOLE} 0 ${big} 0 ${at(HOLE, start)} Z`} />;
          })}
          <text x={C} y={C - 1} textAnchor="middle" className="fill-tuklas-topbar font-bold" fontSize="22" aria-hidden="true">{on ? counts[on] : total}</text>
          <text x={C} y={C + 14} textAnchor="middle" className="fill-slate-500" fontSize="10" aria-hidden="true">{on ? MASTERY_STYLE[on].label : total === 1 ? "skill" : "skills"}</text>
        </svg>
        <ul className="grid @[350px]:grid-cols-2 gap-x-5 gap-y-2 @[350px]:gap-y-3 flex-1 min-w-0">
          {MASTERY_ORDER.map((l) => (
            <li key={l} className="flex gap-2 text-sm text-tuklas-topbar min-w-0">
              <span className="pt-1"><Dot level={l} /></span>
              <span className="min-w-0">
                <span className="block font-medium leading-snug">{MASTERY_STYLE[l].label}</span>
                <span className="block text-xs text-slate-500 whitespace-nowrap">{skills(counts[l])} • {share(counts[l], total)}%</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
