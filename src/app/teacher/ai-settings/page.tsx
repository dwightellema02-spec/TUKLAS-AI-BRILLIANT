import React from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { EngineStatusCard, HistoryCard, SandboxCard } from "@/components/teacher/ai/EngineCards";
import { AdaptiveRulesCard, TutorBehaviorCard } from "@/components/teacher/ai/TutorBehaviorCard";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { btnOutline, btnPrimary, noteError, noteOk } from "@/components/ui/styles";
import { DEFAULT_AI_SETTINGS, useAISettings, useTutorTest } from "@/lib/teacher/use-ai-settings";

export interface TeacherAISettingsPageProps {
  onNavigate?: (path: string) => void;
}

export default function TeacherAISettingsPage(_props: TeacherAISettingsPageProps) {
  const { user } = useAuth();
  const settings = useAISettings();
  const tester = useTutorTest();
  const { saved, form, set, changed, saving, notice } = settings;

  if (!saved) return <PageState loading={!settings.loadFailed} title={settings.loadFailed ? "The AI settings did not load" : "Loading the AI settings..."} onRetry={settings.load} />;

  const resetToDefaults = () => {
    set(DEFAULT_AI_SETTINGS);
    settings.setNotice({ ok: true, text: "The default settings are filled in. Press Save & Apply Changes to use them." });
  };

  return (
    <StaffPage>
      <StaffHead
        title="AI Settings & Tutor Behavior Configuration"
        text="Set how Tuklas AI gives hints, and see how it handles Taglish, voice mode and the adaptive loop"
        actions={
          <>
            <span className="inline-flex items-center min-h-[42px] rounded-lg border border-[#C9D3EA] bg-white/70 px-3.5 text-sm text-tuklas-topbar">Applies to: All Classes</span>
            <button type="button" onClick={resetToDefaults} className={btnOutline}>Reset to Defaults</button>
            <button type="button" onClick={settings.save} disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Save & Apply Changes"}</button>
          </>
        }
      />
      <hr className="mt-5 border-[#CFD9EF]" />
      {notice && <p role={notice.ok ? "status" : "alert"} className={`mt-4 ${notice.ok ? noteOk : noteError}`}>{notice.text}</p>}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2.04fr)_minmax(0,1fr)] items-start">
        <section aria-labelledby="ai-persona" className="min-w-0">
          <h2 id="ai-persona" className="mb-3 text-lg sm:text-[19px] font-semibold text-tuklas-topbar">AI Tutoring Persona & Adaptive Rule Settings</h2>
          <div className="space-y-5"><TutorBehaviorCard form={form} set={set} /><AdaptiveRulesCard /></div>
        </section>
        <section aria-labelledby="ai-engine" className="min-w-0">
          <h2 id="ai-engine" className="mb-3 text-lg sm:text-[19px] font-semibold text-tuklas-topbar">AI Engine Status & Live Sandbox Simulation</h2>
          <div className="space-y-5"><EngineStatusCard form={form} set={set} test={tester.result} /><SandboxCard tester={tester} unsaved={changed} /><HistoryCard saves={settings.saves} by={user?.name ?? "you"} /></div>
        </section>
      </div>
    </StaffPage>
  );
}
