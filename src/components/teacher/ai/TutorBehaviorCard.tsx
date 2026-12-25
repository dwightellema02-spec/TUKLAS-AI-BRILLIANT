import React from "react";
import { FixedValue, SettingRow } from "@/components/teacher/ai/SettingRow";
import { Panel } from "@/components/ui/Panel";
import { Switch } from "@/components/ui/Switch";
import { selectField } from "@/components/ui/styles";
import { ADAPTIVE_CONFIG } from "@/config/adaptive-learning";
import { KNOWN_RMA_LEVELS, RMA_CONFIG } from "@/config/rma";
import type { AISettings } from "@/lib/teacher/use-ai-settings";

const HINT_STRATEGY: Array<[number, string]> = [
  [3, "Graduated Hints (1: Concept → 2: Clue → 3: Example)"],
  [2, "Two Hints (1: Concept → 2: Clue)"],
  [1, "One Hint (Concept only)"],
];

/** How the tutor behaves. The switch and the hint strategy can be changed; the locked lines are rules built into the tutor. */
export function TutorBehaviorCard({ form, set }: { form: AISettings; set: (patch: Partial<AISettings>) => void }) {
  return (
    <Panel headingLevel={3} title="AI Tutor Behavior & Pedagogical Guardrails">
      <SettingRow title="AI Tutor for Learners" text="Turns the AI Tutor on or off in every lesson and practice set. When it is off, learners see that their teacher has disabled it.">
        <Switch label="AI Tutor for Learners" hideLabel checked={form.aiTutorEnabled} onChange={(on) => set({ aiTutorEnabled: on })} />
      </SettingRow>
      <SettingRow title="Never Give Final Answers" text="The AI guides with scaffolding, questions and hints. Every reply is checked before a learner sees it." locked="Locked/Mandatory for pedagogy" />
      <SettingRow title="Taglish / Conversational Filipino Support" text="The AI understands Tagalog and Taglish, and answers in Taglish when the learner writes that way." locked="Always on" />
      <SettingRow title="Optional Voice Mode (Text-to-Speech & Voice Input)" text="Learners can listen to hints and speak their questions. Each learner chooses when to use it." locked="Always on" />
      <SettingRow stack title={<label htmlFor="hint-strategy">Hint Scaffolding Strategy</label>} text={"How many hints a practice question gives when a learner presses \"Need a Hint\"."}>
        <select id="hint-strategy" value={form.maxHintLevel} onChange={(e) => set({ maxHintLevel: Number(e.target.value) })} className={`${selectField} lg:max-w-[430px]`}>
          {HINT_STRATEGY.map(([level, text]) => <option key={level} value={level}>{text}</option>)}
        </select>
      </SettingRow>
      <div className="pt-3">
        <h4 className="text-[15px] font-semibold text-tuklas-topbar">AI Tone & Encouragement Style</h4>
        <div className="mt-2 inline-flex items-start gap-3 rounded-xl border-[1.5px] border-tuklas-primary bg-[#EDF3FF] px-4 py-3">
          <span aria-hidden="true" className="mt-0.5 w-[18px] h-[18px] shrink-0 rounded-full border-[5px] border-tuklas-primary bg-white" />
          <span className="min-w-0"><span className="block text-[15px] font-semibold text-tuklas-topbar leading-snug">Empathetic & Encouraging</span><span className="block text-sm text-slate-600">Patient and supportive for Grade 7 learners. The tutor always uses this tone.</span></span>
        </div>
      </div>
    </Panel>
  );
}

const pct = (n: number) => Math.round(n * 100);
const joined = (names: string[]) => names.map((n) => n.replace(/ Proficient$/, "")).join("/");

/** The rules of the adaptive loop, read from the same configuration the platform uses. */
export function AdaptiveRulesCard() {
  const { lowAccuracyThreshold: low, highAccuracyThreshold: high, recentAttemptWindow, minimumAttemptsForAdaptation, prerequisiteWeaknessThreshold } = ADAPTIVE_CONFIG;
  const startsAt = (d: string) => KNOWN_RMA_LEVELS.filter((l) => RMA_CONFIG.tierStartDifficulty[RMA_CONFIG.levelTier[l]] === d);
  const tiles = [
    [`< ${pct(low)}% Accuracy`, "Easier practice and review"],
    [`${pct(low)}–${pct(high) - 1}% Accuracy`, "Stay at the current level"],
    [`≥ ${pct(high)}% Accuracy`, "Unlock harder practice"],
  ];
  return (
    <Panel headingLevel={3} title="Adaptive Loop Thresholds & Rules">
      <SettingRow stack title="Starting Point Calibration (RMA Phase 52)" text="Sets the first practice level from the learner's RMA record. Their own answers take over after that.">
        <FixedValue>RMA Map ({joined(startsAt("EASY"))} → Easy; {joined(startsAt("MEDIUM"))} → Medium)</FixedValue>
      </SettingRow>
      <SettingRow stack title="Review Trigger Threshold" text="Sends the learner to a guided review of the skill before more practice.">
        <FixedValue>Below {pct(low)}% with a concept or sign mistake</FixedValue>
      </SettingRow>
      <div className="py-3">
        <h4 className="text-[15px] font-semibold text-tuklas-topbar">Accuracy-Based Progression Rules</h4>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {tiles.map(([rule, text]) => <div key={rule} className="rounded-xl bg-[#F3F6FD] px-4 py-3"><p className="text-[15px] font-semibold text-tuklas-topbar">{rule}</p><p className="mt-0.5 text-sm text-slate-600">{text}</p></div>)}
        </div>
        <p className="mt-2 text-[13px] text-slate-600">Counted over the last {recentAttemptWindow} answers on a skill, after at least {minimumAttemptsForAdaptation} answers. If an earlier skill it needs is below {pct(prerequisiteWeaknessThreshold)}%, that skill is reviewed first.</p>
      </div>
      <SettingRow title="Teacher Override Priority" text="A lesson that you open early for a learner stays open, whatever these rules say. Set it in your class, under Lesson Access." locked="Always on" />
    </Panel>
  );
}
