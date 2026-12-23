/**
 * Tuklas AI - Mastery Badge Component
 * Accessible visual representation of the 5 controlled mastery levels (colors: docs/design/DESIGN_SYSTEM.md)
 */

import React from "react";
import type { MasteryLevel } from "@/lib/mastery/mastery-types";
import { MASTERY_STYLE } from "@/lib/mastery/mastery-style";

interface MasteryBadgeProps {
  level: MasteryLevel;
  size?: "sm" | "md" | "lg";
  /** The colored dot before the word. */
  showIcon?: boolean;
  className?: string;
}

const SIZE = {
  sm: { pill: "px-2 py-0.5 text-[11px] gap-1.5", dot: "w-2 h-2" },
  md: { pill: "px-2.5 py-1 text-[13px] gap-1.5", dot: "w-2.5 h-2.5" },
  lg: { pill: "px-3.5 py-1.5 text-sm gap-2 font-bold", dot: "w-2.5 h-2.5" },
};

export function MasteryBadge({ level, size = "md", showIcon = true, className = "" }: MasteryBadgeProps) {
  const style = MASTERY_STYLE[level] ?? MASTERY_STYLE.NOT_STARTED;
  return (
    <span className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap ${SIZE[size].pill} ${style.pill} ${className}`}>
      {showIcon && <span aria-hidden="true" className={`rounded-full shrink-0 ${SIZE[size].dot}`} style={{ backgroundColor: style.color }} />}
      <span className="sr-only">Mastery level: </span>
      <span>{style.label}</span>
    </span>
  );
}
