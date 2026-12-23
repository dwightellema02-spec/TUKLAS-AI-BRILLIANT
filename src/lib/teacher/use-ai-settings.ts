import { useCallback, useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";

export interface AISettings { aiTutorEnabled: boolean; maxHintLevel: number; model: string; allowDirectStudentChat: boolean; provider: string }

/** The values the server starts with. */
export const DEFAULT_AI_SETTINGS: AISettings = { aiTutorEnabled: true, maxHintLevel: 3, model: "gemini-3.8-flash", allowDirectStudentChat: true, provider: "gemini" };

const read = (d: any): AISettings => ({
  aiTutorEnabled: Boolean(d.aiTutorEnabled),
  maxHintLevel: Number(d.maxHintLevel) || 3,
  model: d.model || DEFAULT_AI_SETTINGS.model,
  allowDirectStudentChat: Boolean(d.allowDirectStudentChat),
  provider: d.provider || DEFAULT_AI_SETTINGS.provider,
});

/** The tutor settings: `form` is what the teacher sees, `saved` is what the server uses. `saves` lists what was saved during this visit. */
export function useAISettings() {
  const [saved, setSaved] = useState<AISettings | null>(null);
  const [form, setForm] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [saves, setSaves] = useState<Array<{ at: Date; settings: AISettings }>>([]);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      const res = await authFetch("/api/ai/settings");
      const json = await res.json();
      if (!res.ok || !json.data) throw new Error();
      setSaved(read(json.data)); setForm(read(json.data));
    } catch { setLoadFailed(true); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true); setNotice(null);
    try {
      const res = await authFetch("/api/ai/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to update settings.");
      setSaved(form);
      setSaves((s) => [{ at: new Date(), settings: form }, ...s]);
      setNotice({ ok: true, text: "Saved. The tutor uses these settings from now on." });
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : "Failed to save settings." });
    } finally { setSaving(false); }
  };

  const set = (patch: Partial<AISettings>) => { setNotice(null); setForm((f) => ({ ...f, ...patch })); };
  const changed = !!saved && (Object.keys(form) as Array<keyof AISettings>).some((k) => form[k] !== saved[k]);
  return { saved, form, set, changed, loadFailed, load, save, saving, notice, setNotice, saves };
}

export interface TutorTest { content: string; guidingQuestion?: string; encouragement?: string; provider: string; model: string; seconds: number }

/** Sends one question to the tutor the way a learner does and measures how long the answer takes. */
export function useTutorTest() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<TutorTest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (question: string) => {
    setRunning(true); setError(null);
    const start = performance.now();
    try {
      const res = await authFetch("/api/ai/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentQuery: question, helpLevel: "LEVEL_1_HINT" }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "The test did not work");
      const m = json.data.message ?? {}, p = json.data.providerInfo ?? {};
      setResult({ content: m.content ?? "", guidingQuestion: m.guidingQuestion || undefined, encouragement: m.encouragement || undefined, provider: p.provider ?? "", model: p.model ?? "", seconds: (performance.now() - start) / 1000 });
    } catch (e) {
      setResult(null); setError(e instanceof Error ? e.message : "The test did not work");
    } finally { setRunning(false); }
  };
  return { running, result, error, run };
}
