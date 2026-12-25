import React, { ReactNode, useState } from "react";
import { RefreshCw } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { Switch } from "@/components/ui/Switch";
import { btnOutline, field, fieldLabel, noteError, noteWarn, selectField, textarea } from "@/components/ui/styles";
import type { AISettings, TutorTest, useTutorTest } from "@/lib/teacher/use-ai-settings";

const seconds = (s: number) => (s < 0.1 ? "less than 0.1 s" : `${s.toFixed(1)} s`);
const isGemini = (t: TutorTest) => /gemini/i.test(t.provider);

function StatusDot({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D]"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />{children}</span>;
}
const Dot = () => <span aria-hidden="true" className="mx-1.5 text-slate-400">•</span>;

/** What answers the learners. The engine that is really in use is known from the last test prompt, never guessed. */
export function EngineStatusCard({ form, set, test }: { form: AISettings; set: (patch: Partial<AISettings>) => void; test: TutorTest | null }) {
  const name = "block text-[15px] font-semibold text-tuklas-topbar";
  return (
    <Panel headingLevel={3} title="AI Engine & Infrastructure Status">
      <div className="space-y-3.5 text-sm text-slate-700 leading-relaxed">
        <p><b className={name}>Primary Engine:</b>{!test ? <>Google Gemini<Dot />Run the test prompt below to check it</> : isGemini(test) ? <>Google Gemini ({test.model})<Dot /><StatusDot>Active</StatusDot><Dot />Last reply: {seconds(test.seconds)}</> : <>Google Gemini<Dot />Did not answer the last test</>}</p>
        <p><b className={name}>Fallback Engine:</b>Built-in Local Rule Engine<Dot />{test && !isGemini(test) ? <><StatusDot>Active</StatusDot><Dot />Last reply: {seconds(test.seconds)}</> : <><StatusDot>Ready</StatusDot><Dot />Answers when Gemini does not</>}</p>
        <p><b className={name}>Curriculum Context:</b>DepEd MATATAG Grade 7 Mathematics<Dot />From the lesson the learner is in</p>
        <p><b className={name}>Context Memory:</b>Last 6 messages of each conversation</p>
      </div>
      <details className="mt-4 pt-3.5 border-t border-[#E8EEFB]">
        <summary className="cursor-pointer w-fit py-1 text-sm font-semibold text-tuklas-accent-blue hover:underline">Engine preferences</summary>
        <div className="mt-3 space-y-3.5">
          <div><label htmlFor="ai-provider" className={fieldLabel}>AI Provider Engine</label><select id="ai-provider" value={form.provider} onChange={(e) => set({ provider: e.target.value })} className={selectField}><option value="gemini">Google Gemini AI</option><option value="local">Local Pedagogical Rule Engine (no outside service)</option></select></div>
          <div><label htmlFor="ai-model" className={fieldLabel}>Model Identifier</label><input id="ai-model" type="text" value={form.model} onChange={(e) => set({ model: e.target.value })} className={field} /></div>
          <Switch className="w-full justify-between" label="Open Student Questions" checked={form.allowDirectStudentChat} onChange={(on) => set({ allowDirectStudentChat: on })} />
          <p className="text-[13px] text-slate-600 leading-relaxed">These three are saved as preferences only. The engine and model that answer are the ones set up on the server by the administrator, and learners can ask open questions whenever the AI Tutor is on.</p>
        </div>
      </details>
    </Panel>
  );
}

/** Ask the tutor something as a learner would, with the settings that are saved now. */
export function SandboxCard({ tester, unsaved }: { tester: ReturnType<typeof useTutorTest>; unsaved: boolean }) {
  const [question, setQuestion] = useState("ano po ba gagawin sa (-15) + (+8)?");
  const { running, result, error, run } = tester;
  return (
    <Panel headingLevel={3} title="Live Behavior Sandbox (Test Settings)">
      <p className="-mt-1.5 text-sm text-slate-600">Test how the AI tutor handles a typical Grade 7 question.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (question.trim() && !running) run(question.trim()); }} className="mt-3 space-y-3.5">
        <textarea aria-label="Question to test" rows={2} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} className={`${textarea} bg-[#F8FAFF]!`} />
        <div aria-live="polite">
          {error && <p className={noteError}>{error}</p>}
          {result && !error && (
            <div data-testid="sandbox-answer" className={`rounded-xl border border-[#B9CDF6] bg-[#EDF3FF] px-4 py-3 text-sm text-slate-900 leading-relaxed ${running ? "opacity-60" : ""}`}>
              <MathText className="text-slate-900" content={`**Tuklas AI Tutor:** ${result.content}`} />
              {result.guidingQuestion && <div className="mt-2"><MathText content={result.guidingQuestion} /></div>}
              {result.encouragement && <p className="mt-2 font-medium text-[#1E3A8A]">{result.encouragement}</p>}
            </div>
          )}
        </div>
        {unsaved && <p className={noteWarn}>You have unsaved changes. The test uses the settings that are saved now.</p>}
        <button type="submit" disabled={running || !question.trim()} className={`${btnOutline} w-full`}><RefreshCw className={`w-4 h-4 ${running ? "animate-spin" : ""}`} />{running ? "Asking the tutor..." : "Run Test Prompt"}</button>
      </form>
    </Panel>
  );
}

/** What was saved since the page was opened. */
export function HistoryCard({ saves, by }: { saves: Array<{ at: Date; settings: AISettings }>; by: string }) {
  return (
    <Panel headingLevel={3} title="Configuration History">
      {saves.length === 0 ? <p className="text-sm text-slate-700">Nothing changed since you opened this page.</p> : (
        <ul className="space-y-2.5 text-sm text-slate-700">
          {saves.map(({ at, settings: s }, i) => (
            <li key={at.getTime()}>
              <b className="text-tuklas-topbar">{i === 0 ? "Last modified: " : "Before that: "}</b>{at.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })} by {by}
              <span className="block text-slate-600">AI Tutor {s.aiTutorEnabled ? "on" : "off"}, up to {s.maxHintLevel} hint{s.maxHintLevel === 1 ? "" : "s"}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 pt-3 border-t border-[#E8EEFB] text-[13px] text-slate-600 leading-relaxed">The settings stay until the Tuklas server restarts. After a restart it uses the defaults again.</p>
    </Panel>
  );
}
