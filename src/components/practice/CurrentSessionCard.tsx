import React, { ReactNode, useEffect, useState } from "react";
import { Panel } from "@/components/ui/Panel";
import { ADAPTIVE_CONFIG } from "@/config/adaptive-learning";
import { MASTERY_STYLE } from "@/lib/mastery/mastery-style";
import type { MasteryLevel } from "@/lib/mastery/mastery-types";

const LOW = Math.round(ADAPTIVE_CONFIG.lowAccuracyThreshold * 100);
const HIGH = Math.round(ADAPTIVE_CONFIG.highAccuracyThreshold * 100);

/** Minutes and seconds since the set was opened. */
function Clock({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  return <span className="tabular-nums">{s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}{two(Math.floor(s / 60) % 60)}:{two(s % 60)}</span>;
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-slate-500">{name}</dt>
      <dd className="mt-0.5 text-[15px] text-tuklas-topbar leading-snug">{children}</dd>
    </div>
  );
}

/** Score, time, mastery and the adaptive rule that fits the answers so far. */
export function CurrentSessionCard({ right, finished, since, mastery }: { right: number; finished: number; since: number; mastery: { status: MasteryLevel; accuracy: number } | null }) {
  const accuracy = finished ? Math.round((right / finished) * 100) : 0;
  return (
    <Panel title="Current Session">
      <dl className="space-y-3.5">
        <div className="flex gap-5">
          <Row name="Score">{finished ? `${right} / ${finished} Correct (${accuracy}% Accuracy)` : "No question finished yet"}</Row>
          <div className="border-l border-[#D9E2F5] pl-5 shrink-0"><Row name="Time"><Clock since={since} /></Row></div>
        </div>
        <Row name="Mastery">{mastery && mastery.status !== "NOT_STARTED" ? `${MASTERY_STYLE[mastery.status].label} (${Math.round(mastery.accuracy * 100)}%)` : "Not Started"}</Row>
        <Row name="Next Adaptive Step">
          {finished < ADAPTIVE_CONFIG.minimumAttemptsForAdaptation
            ? `Shown after ${ADAPTIVE_CONFIG.minimumAttemptsForAdaptation} questions`
            : accuracy < LOW
              ? `Accuracy below ${LOW}%: Easier practice`
              : accuracy < HIGH
                ? `Accuracy ${LOW}–${HIGH - 1}%: Same level practice`
                : `Accuracy ${HIGH}% and up: Harder practice`}
        </Row>
      </dl>
    </Panel>
  );
}
