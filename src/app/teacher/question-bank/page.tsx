import React, { useEffect, useState } from "react";
import { QuestionStatus } from "@prisma/client";
import { HelpCircle, Loader2, Plus, Search } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { QUESTION_LEVEL } from "@/components/teacher/QuestionPicker";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { CONTENT_STATUS, StatusPill, statusLabel } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary, field, noteError, noteOk, selectField } from "@/components/ui/styles";
import { QUESTION_TYPE_LABEL, questionTypeLabel } from "@/lib/practice/question-types";

export interface TeacherQuestionBankPageProps {
  onNavigate?: (path: string) => void;
}

const PAGE_SIZE = 20;
const LEVEL_PILL: Record<string, string> = { EASY: "bg-[#DCFCE7] text-[#166534]", MEDIUM: "bg-[#FEF3C7] text-[#92400E]", HARD: "bg-[#FEE2E2] text-[#B91C1C]" };
const pill = "inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap";

export default function TeacherQuestionBankPage({ onNavigate }: TeacherQuestionBankPageProps) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [noSkillOnly, setNoSkillOnly] = useState(false);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const loadQuestions = async (quiet = false) => {
    if (!quiet) setLoading(true);
    setFailed(false);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (typeFilter !== "ALL") params.append("type", typeFilter);
      if (difficultyFilter !== "ALL") params.append("difficulty", difficultyFilter);
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (noSkillOnly) params.append("noSkill", "true");

      const res = await fetch(`/api/questions?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        // newest first, also in the demo store, which lists them in the order they were made
        setQuestions([...(json.data || [])].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)));
      } else setFailed(true);
    } catch (e) {
      console.error("Error loading questions", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setVisible(PAGE_SIZE);
    loadQuestions();
  }, [typeFilter, difficultyFilter, statusFilter, noSkillOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVisible(PAGE_SIZE);
    loadQuestions();
  };

  const handleStatusChange = async (id: string, newStatus: QuestionStatus) => {
    setNotice(null);
    try {
      const res = await fetch(`/api/questions/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setNotice({ ok: true, text: `The question is now: ${statusLabel(newStatus)}.` });
        loadQuestions(true);
      } else {
        const json = await res.json().catch(() => ({}));
        setNotice({ ok: false, text: json.error || "The status could not be changed." });
      }
    } catch (e) {
      console.error("Failed to update status", e);
      setNotice({ ok: false, text: "The status could not be changed. Check the internet connection, then try again." });
    }
  };

  const filtered = !!search || typeFilter !== "ALL" || difficultyFilter !== "ALL" || statusFilter !== "ALL" || noSkillOnly;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Practice Sets", path: "/teacher/practice-sets" }, { label: "Question Bank" }]}
        onNavigate={handleNav}
        title="Question Bank"
        text="All questions for practice sets and assessments. Learners only get questions that are published."
        actions={<button type="button" onClick={() => handleNav("/teacher/questions/new")} className={btnPrimary}><Plus className="w-4 h-4" />New Question</button>}
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} role="search" className="flex gap-2.5 w-full xl:w-auto xl:flex-1 xl:max-w-xl">
            <div className="relative flex-1 min-w-0">
              <Search aria-hidden="true" className="w-[18px] h-[18px] text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" aria-label="Search questions" placeholder="Search questions..." value={search} onChange={(e) => setSearch(e.target.value)} className={`${field} pl-10!`} />
            </div>
            <button type="submit" className={btnOutline}>Search</button>
          </form>
          <select aria-label="Question type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={`${selectField} w-auto! max-sm:flex-1 max-sm:min-w-[45%]`}>
            <option value="ALL">All types</option>
            {Object.entries(QUESTION_TYPE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select aria-label="Level" value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className={`${selectField} w-auto! max-sm:flex-1 max-sm:min-w-[45%]`}>
            <option value="ALL">All levels</option>
            {Object.entries(QUESTION_LEVEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${selectField} w-auto! max-sm:flex-1 max-sm:min-w-[45%]`}>
            <option value="ALL">All statuses</option>
            {Object.keys(CONTENT_STATUS).map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
          </select>
          <label className="inline-flex items-center gap-2 min-h-[42px] text-sm font-medium text-tuklas-topbar">
            <input type="checkbox" data-testid="no-skill-filter" checked={noSkillOnly} onChange={(e) => setNoSkillOnly(e.target.checked)} className="w-[18px] h-[18px] accent-tuklas-primary" />
            Only questions without a skill
          </label>
        </div>

        {notice && <p role={notice.ok ? "status" : "alert"} className={`mt-4 ${notice.ok ? noteOk : noteError}`}>{notice.text}</p>}

        <div className="mt-4 pt-4 border-t border-[#E8EEFB]">
          {loading ? (
            <p className="flex items-center gap-2 py-10 justify-center text-sm text-slate-600"><Loader2 className="w-4 h-4 animate-spin" />Loading questions…</p>
          ) : failed ? (
            <div className="py-8 text-center"><p role="alert" className="text-sm text-slate-700">The questions could not be loaded.</p><button type="button" onClick={() => loadQuestions()} className={`${btnOutline} mt-4`}>Try again</button></div>
          ) : questions.length === 0 ? (
            <div className="py-10 text-center">
              <HelpCircle aria-hidden="true" className="w-9 h-9 text-tuklas-primary mx-auto" />
              <p className="mt-3 text-base font-bold text-tuklas-topbar">{filtered ? "No question matches" : "No questions yet"}</p>
              <p className="mt-1 text-sm text-slate-600">{filtered ? "Change the search or the filters." : "Write the first question of your bank."}</p>
            </div>
          ) : (
            <>
              <p className="mb-1 text-sm text-slate-600">{questions.length} question{questions.length === 1 ? "" : "s"}, newest first</p>
              <ul className="divide-y divide-[#E8EEFB]">
                {questions.slice(0, visible).map((q) => {
                  const mine = user?.role === "ADMIN" || !q.createdById || q.createdById === user?.id; // the server lets a teacher change only their own questions
                  return (
                    <li key={q.id} className="flex flex-col lg:flex-row lg:items-center gap-x-6 gap-y-3 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-medium text-slate-900 leading-relaxed"><MathText content={q.prompt} /></div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-slate-600">
                          <span className={`${pill} bg-[#E7EEFD] text-[#1E40AF]`}>{questionTypeLabel(q.type)}</span>
                          <span className={`${pill} ${LEVEL_PILL[q.difficulty] ?? "bg-[#E8ECF4] text-slate-700"}`}>{QUESTION_LEVEL[q.difficulty] ?? q.difficulty}</span>
                          {q.skill ? (
                            <span>Skill: {q.skill.title}</span>
                          ) : (
                            <span data-testid="no-skill-badge" title="Answers to this question cannot count towards mastery or recommendations" className={`${pill} border border-[#F3D48B] bg-[#FFF8E6] text-[#92400E]`}>No skill</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0">
                        {mine ? (
                          <select aria-label="Change the status" value={q.status} onChange={(e) => handleStatusChange(q.id, e.target.value as QuestionStatus)} className={`${selectField} w-[132px]!`}>
                            {Object.keys(CONTENT_STATUS).map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
                          </select>
                        ) : (
                          <StatusPill status={q.status} />
                        )}
                        <button type="button" onClick={() => handleNav(`/teacher/questions/${q.id}/preview`)} className={btnOutline}>Preview</button>
                        {mine && <button type="button" onClick={() => handleNav(`/teacher/questions/${q.id}/edit`)} className={btnOutline}>Edit</button>}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {questions.length > visible && (
                <div className="pt-4 border-t border-[#E8EEFB] text-center">
                  <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className={btnOutline}>Show {Math.min(PAGE_SIZE, questions.length - visible)} more</button>
                  <p className="mt-2 text-sm text-slate-600">Showing {visible} of {questions.length}</p>
                </div>
              )}
            </>
          )}
        </div>
      </Panel>
    </StaffPage>
  );
}
