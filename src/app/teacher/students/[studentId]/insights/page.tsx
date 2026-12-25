import React, { useState, useEffect } from "react";
import { Award, ChartNoAxesColumn, CircleCheck, Compass, Eye, History, PencilLine, RefreshCw, RotateCcw, Sparkles } from "lucide-react";
import { TeacherAdaptiveOverrideModal } from "@/components/adaptive/TeacherAdaptiveOverrideModal";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { MasteryDetailModal } from "@/components/mastery/MasteryDetailModal";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { Dialog } from "@/components/ui/Dialog";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnOutline, btnPrimary, noteError, noteOk } from "@/components/ui/styles";
import { getData } from "@/lib/api/get-data";
import { answerText } from "@/lib/practice/answer-text";
import { questionTypeLabel } from "@/lib/practice/question-types";
import { activityTitle, decisionName, evidenceFacts, levelName, mistakeName, plainReason, recommendationSource, recommendationStatus, triggerName } from "@/lib/teacher/plain-names";
import type { MistakeAnalysisDTO } from "@/lib/ai/types";
import type { AdaptiveRecommendationDTO } from "@/lib/adaptive/adaptive-types";
import type { SkillMasteryDTO } from "@/lib/mastery/mastery-types";

export interface TeacherStudentInsightsPageProps {
  studentId: string;
  onNavigate?: (path: string) => void;
}

type Tab = "MASTERY" | "ADAPTIVE" | "MISTAKES";
const CATEGORIES = ["ALL", "CONCEPTUAL_MISUNDERSTANDING", "SIGN_ERROR", "CALCULATION_ERROR", "PREREQUISITE_GAP", "APPLICATION_DIFFICULTY", "POSSIBLE_CARELESS_ERROR"];
const pill = "inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap";
const when = (iso: string) => new Date(iso).toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
const STATUS_CLS: Record<string, string> = { ACTIVE: "bg-[#D9F7E4] text-[#14713A]", COMPLETED: "bg-[#DDE9FE] text-[#1E40AF]" };

/** A saved answer to a matching or ordering question is text that holds a list or pairs. */
function shownAnswer(type: string, stored: unknown, questionData?: unknown): string {
  let answer = stored;
  if (typeof stored === "string" && /^[[{]/.test(stored.trim())) { try { answer = JSON.parse(stored); } catch { /* shown as it is */ } }
  return answerText({ type, questionData }, answer);
}

/** The numbers a recommendation was based on, as small facts. */
function Facts({ summary }: { summary?: string | null }) {
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {evidenceFacts(summary).map(([k, v]) => <div key={k} className="flex gap-1.5"><dt className="text-slate-600">{k}:</dt><dd className="font-semibold text-tuklas-topbar">{v}</dd></div>)}
    </dl>
  );
}

/** The full evidence behind one learner's results: skill levels, next steps with the teacher's overrides, and mistake patterns. */
export default function TeacherStudentInsightsPage({ studentId, onNavigate }: TeacherStudentInsightsPageProps) {
  const [activeTab, setActiveTab] = useState<Tab>("MASTERY");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState<MistakeAnalysisDTO[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [activeEvidenceModal, setActiveEvidenceModal] = useState<MistakeAnalysisDTO | null>(null);

  // Phase 10 Mastery state
  const [masteries, setMasteries] = useState<SkillMasteryDTO[]>([]);
  const [loadingMastery, setLoadingMastery] = useState(false);
  const [selectedMasteryForAudit, setSelectedMasteryForAudit] = useState<SkillMasteryDTO | null>(null);

  // Phase 9 Adaptive state
  const [adaptiveHistory, setAdaptiveHistory] = useState<AdaptiveRecommendationDTO[]>([]);
  const [loadingAdaptive, setLoadingAdaptive] = useState(false);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [selectedRecForOverride, setSelectedRecForOverride] = useState<AdaptiveRecommendationDTO | null>(null);
  const [recalculatingAdaptive, setRecalculatingAdaptive] = useState(false);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/teacher/students/${studentId}/insights`, { headers });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load student insights.");
      setInsights(json.data || []);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error loading insights";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const loadAdaptive = async () => {
    setLoadingAdaptive(true);
    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/teacher/students/${studentId}/adaptive/recommendations`, { headers });
      const json = await res.json();
      if (res.ok) {
        setAdaptiveHistory(json.data || []);
      }
    } catch (e) {
      console.warn("Failed to load student adaptive history:", e);
    } finally {
      setLoadingAdaptive(false);
    }
  };

  const loadMasteries = async () => {
    setLoadingMastery(true);
    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/teacher/students/${studentId}/mastery`, { headers });
      const json = await res.json();
      if (res.ok) {
        setMasteries(json.data || []);
      }
    } catch (e) {
      console.warn("Failed to load student masteries:", e);
    } finally {
      setLoadingMastery(false);
    }
  };

  useEffect(() => {
    loadInsights();
    loadAdaptive();
    loadMasteries();
    let live = true;
    getData<any>(`/api/teacher/students/${studentId}`).then((d) => { if (live && d?.student?.name) setName(d.student.name); });
    return () => { live = false; };
  }, [studentId]);

  const handleRecalculateAdaptive = async () => {
    setRecalculatingAdaptive(true);
    setError(null);
    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/teacher/students/${studentId}/adaptive/recommendation`, {
        method: "POST",
        headers,
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to recalculate recommendation.");
      await loadAdaptive();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Recalculation failed");
    } finally {
      setRecalculatingAdaptive(false);
    }
  };

  const handleTriggerAnalysis = async () => {
    setAnalyzing(true);
    setError(null);
    setNotice(null);
    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/teacher/students/${studentId}/analyze`, {
        method: "POST",
        headers,
        // no skill id: the analyzer looks at the learner's latest answers in any skill
        body: JSON.stringify({ maxAttempts: 10 }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate analysis.");
      await loadInsights();
      setActiveTab("MISTAKES");
      setNotice("The learner's latest answers were analyzed. The newest result is first.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Analysis failed";
      setError(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  // A saved choice is only its id ("c1"), so the words are read from the question itself.
  const [questionData, setQuestionData] = useState<Record<string, unknown>>({});
  useEffect(() => {
    const ids = new Set((activeEvidenceModal?.evidences ?? []).filter((e) => e.questionType === "MULTIPLE_CHOICE" && e.studentAnswer && !(e.questionId in questionData)).map((e) => e.questionId));
    ids.forEach((id) => getData<any>(`/api/questions/${id}`).then((q) => { if (q) setQuestionData((all) => ({ ...all, [id]: q.questionData })); }));
  }, [activeEvidenceModal]);

  const filteredInsights = insights.filter((item) => {
    if (selectedCategory === "ALL") return true;
    return item.category === selectedCategory;
  });
  const activeRec = adaptiveHistory.find((r) => r.status === "ACTIVE");
  const skillName = (rec: AdaptiveRecommendationDTO) => rec.skillTitle || masteries.find((m) => m.skillId === rec.skillId)?.skillTitle || rec.lessonTitle || "Current skill";
  const spin = (on: boolean) => `w-4 h-4 ${on ? "animate-spin" : ""}`;

  return (
    <StaffPage>
      <StaffHead
        crumbs={[{ label: "Students", path: "/teacher/students" }, { label: name || "Learner", path: `/teacher/students/${studentId}` }, { label: "Detailed Insights" }]}
        onNavigate={handleNav}
        title={name ? `Learning Insights: ${name}` : "Learning Insights"}
        text="Skill levels, next steps and mistake patterns, each with the evidence behind it."
        actions={<>
          <button type="button" onClick={() => { loadInsights(); loadAdaptive(); loadMasteries(); }} disabled={loading} className={btnOutline}><RefreshCw className={spin(loading)} />Refresh</button>
          <button type="button" onClick={handleTriggerAnalysis} disabled={analyzing} className={btnPrimary}><Sparkles className="w-4 h-4" />{analyzing ? "Analyzing..." : "Analyze Mistakes Now"}</button>
        </>}
      />

      {error && <p role="alert" className={`${noteError} mt-4`}>{error}</p>}
      {notice && !error && <p role="status" className={`${noteOk} mt-4`}>{notice}</p>}

      <Tabs<Tab>
        className="mt-5"
        idBase="insights"
        label="Learner insights"
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "MASTERY", label: `Skill Mastery (${masteries.length})` },
          { id: "ADAPTIVE", label: "Next Steps and Overrides" },
          { id: "MISTAKES", label: `Mistake Patterns (${insights.length})` },
        ]}
      />

      <TabPanel idBase="insights" value={activeTab} className="mt-4 xl:mt-5">
        {activeTab === "MASTERY" && (
          <Panel icon={<Award />} title="Skill Mastery" action={<button type="button" onClick={loadMasteries} disabled={loadingMastery} className="inline-flex items-center gap-2 min-h-[34px] text-sm font-semibold text-tuklas-primary hover:underline disabled:opacity-50"><RotateCcw className={spin(loadingMastery)} />Check Again</button>}>
            <p className="text-sm text-slate-600 -mt-1">Levels come from answers, steadiness, question difficulty and repeated mistakes.</p>
            {masteries.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">{loadingMastery ? "Loading skills..." : "No skill has been checked yet. Levels appear when the learner answers lesson checkpoints and practice sets."}</p>
            ) : (
              <ul className="mt-4 grid grid-cols-1 lg:grid-cols-2 min-[90rem]:grid-cols-3 gap-3 xl:gap-4">
                {masteries.map((m) => (
                  <li key={m.id} className="min-w-0 flex flex-col rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {m.lessonTitle && <p className="text-[13px] text-slate-600 leading-snug">{m.lessonTitle}</p>}
                        <h3 className="text-base font-semibold text-tuklas-topbar leading-snug">{m.skillTitle}</h3>
                      </div>
                      <MasteryBadge level={m.status} size="sm" />
                    </div>
                    <dl className="mt-3 mb-3 grid grid-cols-4 gap-2 text-center">
                      {[["Accuracy", `${Math.round(m.accuracy * 100)}%`], ["Recent", `${Math.round(m.recentAccuracy * 100)}%`], ["Steady", `${Math.round(m.consistencyScore * 100)}%`], ["Answers", String(m.attemptCount)]].map(([k, v]) => (
                        <div key={k} className="rounded-lg border border-[#E3EAF8] bg-white px-1 py-2"><dt className="text-[13px] text-slate-600">{k}</dt><dd className="mt-0.5 text-base font-bold text-tuklas-topbar">{v}</dd></div>
                      ))}
                    </dl>
                    <div className="mt-auto flex items-center justify-between gap-3">
                      <span className="text-[13px] text-slate-600">Rules {m.masteryVersion.replace(/^MASTERY_V/, "version ")}</span>
                      <button type="button" onClick={() => setSelectedMasteryForAudit(m)} className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#C9D3EA] bg-white text-sm font-semibold whitespace-nowrap text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary"><ChartNoAxesColumn className="w-4 h-4" />View Evidence<span className="sr-only">: {m.skillTitle}</span></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {activeTab === "ADAPTIVE" && (
          <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-2 items-start">
            <Panel icon={<Compass />} title="Current Next Step" action={<button type="button" onClick={handleRecalculateAdaptive} disabled={recalculatingAdaptive} className="inline-flex items-center gap-2 min-h-[34px] text-sm font-semibold text-tuklas-primary hover:underline disabled:opacity-50"><RotateCcw className={spin(recalculatingAdaptive)} />{recalculatingAdaptive ? "Checking..." : "Recalculate"}</button>}>
              {!activeRec ? (
                <div className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center">
                  <p className="text-sm text-slate-600">There is no active recommendation for this learner.</p>
                  <button type="button" onClick={handleRecalculateAdaptive} disabled={recalculatingAdaptive} className={`${btnPrimary} mt-4`}>Create a Recommendation</button>
                </div>
              ) : (
                <div data-testid="active-recommendation">
                  <p className="text-lg font-semibold text-tuklas-topbar leading-snug">{skillName(activeRec)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={`${pill} bg-[#DDE9FE] text-[#1E40AF]`}>{decisionName(activeRec.decisionType)}</span>
                    {activeRec.targetDifficulty && <span className={`${pill} bg-[#E8ECF4] text-slate-700`}>{levelName(activeRec.targetDifficulty)}</span>}
                    <span className={`${pill} bg-[#E8ECF4] text-slate-700`}>{recommendationSource(activeRec.source)}</span>
                  </div>
                  <dl className="mt-4 space-y-3 text-[15px] leading-relaxed">
                    <div><dt className="text-sm font-semibold text-tuklas-topbar">Why</dt><dd className="mt-0.5 text-slate-700">{plainReason(activeRec.reason)}</dd></div>
                    <div><dt className="text-sm font-semibold text-tuklas-topbar">Activity</dt><dd className="mt-0.5 text-slate-700">{activityTitle(activeRec)}</dd></div>
                    {activeRec.explanation?.message && <div><dt className="text-sm font-semibold text-tuklas-topbar">What the learner reads</dt><dd className="mt-1 rounded-xl border border-[#C9D9F9] bg-[#F1F5FE] px-4 py-3 text-slate-800">{activeRec.explanation.message}</dd></div>}
                    <div><dt className="text-sm font-semibold text-tuklas-topbar mb-1">Evidence</dt><dd><Facts summary={activeRec.evidenceSummary} /></dd></div>
                  </dl>
                  <div className="mt-4 pt-4 border-t border-[#E8EEFB] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm text-slate-600">Made on {when(activeRec.createdAt)}</span>
                    <button type="button" onClick={() => { setSelectedRecForOverride(activeRec); setOverrideModalOpen(true); }} className={btnPrimary}><PencilLine className="w-4 h-4" />Override This Step</button>
                  </div>
                </div>
              )}
            </Panel>

            <Panel icon={<History />} title={`History (${adaptiveHistory.length})`}>
              {adaptiveHistory.length === 0 ? <p className="text-sm text-slate-600">{loadingAdaptive ? "Loading history..." : "No recommendation has been made yet."}</p> : (
                <ul className="space-y-3">
                  {adaptiveHistory.map((rec) => (
                    <li key={rec.id} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="text-[15px] font-semibold text-tuklas-topbar mr-auto">{skillName(rec)}</span>
                        <span className={`${pill} ${STATUS_CLS[rec.status] ?? "bg-[#E8ECF4] text-slate-700"}`}>{recommendationStatus(rec.status)}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{decisionName(rec.decisionType)} • {when(rec.createdAt)}</p>
                      <p className="mt-1.5 text-sm text-slate-700 leading-snug">{plainReason(rec.reason)}</p>
                      <div className="mt-2"><Facts summary={rec.evidenceSummary} /></div>
                      {rec.overrides && rec.overrides.length > 0 && (
                        <div className="mt-2.5 rounded-lg border border-[#F3D48B] bg-[#FFF8E6] px-3 py-2.5 text-sm text-[#7C4A03] leading-snug">
                          <p className="font-semibold">Changed by a teacher</p>
                          {rec.overrides.map((o) => <p key={o.id} className="mt-1"><b className="font-semibold">{o.teacherName || "Teacher"}:</b> {decisionName(o.originalDecision)} → {decisionName(o.overrideDecision)}. "{o.reason}"</p>)}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        )}

        {activeTab === "MISTAKES" && (
          <div className="space-y-4 xl:space-y-5">
            <div role="group" aria-label="Kind of mistake" className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const on = selectedCategory === cat;
                return <button key={cat} type="button" aria-pressed={on} onClick={() => setSelectedCategory(cat)} className={`min-h-[36px] px-3.5 rounded-full border text-sm font-medium ${on ? "border-tuklas-primary bg-tuklas-primary text-white" : "border-[#C9D3EA] bg-white text-tuklas-topbar hover:border-tuklas-primary"}`}>{cat === "ALL" ? "All Mistakes" : mistakeName(cat)}</button>;
              })}
            </div>

            {loading ? <p className="py-14 text-center text-sm text-slate-600">Loading mistake patterns...</p> : filteredInsights.length === 0 ? (
              <Panel className="text-center">
                <span aria-hidden="true" className="mx-auto w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center"><CircleCheck className="w-6 h-6" /></span>
                <p className="mt-3 text-base font-bold text-tuklas-topbar">No mistake pattern here yet</p>
                <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">The learner has too few repeated mistakes of this kind, or their recent practice is strong.</p>
                <button type="button" onClick={handleTriggerAnalysis} disabled={analyzing} className={`${btnOutline} mt-4`}>{analyzing ? "Analyzing..." : "Analyze the Latest Answers"}</button>
              </Panel>
            ) : filteredInsights.map((insight) => (
              <Panel
                key={insight.id}
                testId="mistake-insight"
                title={insight.skillTitle || insight.lessonTitle || "Latest answers in all skills"}
                action={<span className="flex flex-wrap justify-end gap-2">{insight.status === "OUTDATED" && <span className={`${pill} bg-[#E8ECF4] text-slate-700`}>Older result</span>}<span className={`${pill} bg-[#FEF3C7] text-[#92400E]`}>{mistakeName(insight.category)}</span></span>}
              >
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[15px] leading-relaxed">
                  <div className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3"><dt className="text-sm font-semibold text-tuklas-topbar">1. What was observed</dt><dd className="mt-1 text-slate-700">{insight.observation}</dd></div>
                  <div className="rounded-xl border border-[#F3D48B] bg-[#FFFBF0] px-4 py-3"><dt className="text-sm font-semibold text-tuklas-topbar">2. Likely pattern</dt><dd className="mt-1 text-slate-700">{insight.pattern}</dd></div>
                  <div className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3"><dt className="text-sm font-semibold text-tuklas-topbar">3. Possible cause</dt><dd className="mt-1 text-slate-700">{insight.possibleCause || "Not clear yet."}</dd></div>
                  <div className="rounded-xl border border-[#C9D9F9] bg-[#F1F5FE] px-4 py-3"><dt className="text-sm font-semibold text-tuklas-topbar">4. Suggested support</dt><dd className="mt-1"><MathText content={insight.recommendation} /></dd></div>
                </dl>
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-600">{Math.round(insight.confidence * 100)}% confidence • Made {triggerName(insight.trigger)} • {when(insight.createdAt)}</p>
                  <button type="button" onClick={() => setActiveEvidenceModal(insight)} className={btnOutline}><Eye className="w-4 h-4" />View Answers ({insight.evidences?.length || 0})</button>
                </div>
              </Panel>
            ))}
          </div>
        )}
      </TabPanel>

      {activeEvidenceModal && (
        <Dialog
          wide
          testId="evidence-dialog"
          title="Answers Behind This Result"
          text={`${mistakeName(activeEvidenceModal.category)} • ${activeEvidenceModal.evidences?.length || 0} answer${activeEvidenceModal.evidences?.length === 1 ? "" : "s"} checked`}
          onClose={() => setActiveEvidenceModal(null)}
          footer={<button type="button" onClick={() => setActiveEvidenceModal(null)} className={btnOutline}>Close</button>}
        >
          {activeEvidenceModal.evidences && activeEvidenceModal.evidences.length > 0 ? (
            <ol className="space-y-3">
              {activeEvidenceModal.evidences.map((ev, idx) => (
                <li key={ev.attemptId || idx} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-tuklas-topbar">{idx + 1}.</span>
                    <span className="text-sm text-slate-600 mr-auto">{questionTypeLabel(ev.questionType)} • {levelName(ev.difficulty)}</span>
                    <span className={`${pill} ${ev.isCorrect ? "bg-[#D9F7E4] text-[#14713A]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>{ev.isCorrect ? "Correct" : "Incorrect"}</span>
                  </div>
                  <MathText content={ev.questionPrompt} className="mt-1.5 text-[15px] text-slate-900" />
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm"><span className="text-slate-600">Learner's answer:</span><MathText content={shownAnswer(ev.questionType, ev.studentAnswer, questionData[ev.questionId])} className="font-semibold text-tuklas-topbar" /></div>
                  {ev.timeTakenMs ? <p className="mt-1 text-[13px] text-slate-600">Time: {Math.round(ev.timeTakenMs / 1000)} seconds</p> : null}
                </li>
              ))}
            </ol>
          ) : <p className="py-6 text-center text-sm text-slate-600">No single answers are linked to this older result.</p>}
        </Dialog>
      )}

      {overrideModalOpen && selectedRecForOverride && (
        <TeacherAdaptiveOverrideModal
          isOpen={overrideModalOpen}
          onClose={() => {
            setOverrideModalOpen(false);
            setSelectedRecForOverride(null);
          }}
          recommendation={selectedRecForOverride}
          studentId={studentId}
          onSuccess={loadAdaptive}
        />
      )}

      <MasteryDetailModal
        isOpen={Boolean(selectedMasteryForAudit)}
        onClose={() => setSelectedMasteryForAudit(null)}
        mastery={selectedMasteryForAudit}
        isTeacherView={true}
        onRecalculate={async (skillId) => {
          await loadMasteries();
          const refreshed = masteries.find((m) => m.skillId === skillId);
          if (refreshed) setSelectedMasteryForAudit(refreshed);
        }}
      />
    </StaffPage>
  );
}
