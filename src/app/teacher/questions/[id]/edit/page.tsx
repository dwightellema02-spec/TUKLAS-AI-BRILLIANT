import React, { useState, useEffect } from "react";
import { QuestionType, QuestionDifficulty, QuestionStatus } from "@prisma/client";
import { Eye, Save } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { QuestionRenderer } from "@/components/practice/QuestionRenderer";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { AnswerFields } from "@/components/teacher/questions/AnswerFields";
import { QUESTION_LEVEL } from "@/components/teacher/QuestionPicker";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { CONTENT_STATUS, StatusPill, statusLabel } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteOk, noteWarn, selectField, textarea } from "@/components/ui/styles";
import { groupSkillsByUnit } from "@/lib/curriculum/skill-label";
import { QUESTION_TYPE_LABEL } from "@/lib/practice/question-types";

export interface TeacherQuestionEditorPageProps {
  questionId?: string; // If undefined, creates new question
  onNavigate?: (path: string) => void;
}

export default function TeacherQuestionEditorPage({
  questionId,
  onNavigate,
}: TeacherQuestionEditorPageProps) {
  const { user } = useAuth();
  const isNew = !questionId || questionId === "new";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // the answer typed into "How Learners See It"; it is never saved
  const [tryAnswer, setTryAnswer] = useState<any>(null);

  // Curriculum Data
  const [skills, setSkills] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);

  // Form State
  const [type, setType] = useState<QuestionType>("MULTIPLE_CHOICE");
  const [prompt, setPrompt] = useState("");
  const [skillId, setSkillId] = useState("");
  // new questions start with no lesson: a made-up demo lesson id does not exist in a real database
  const [lessonId, setLessonId] = useState("");
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>("MEDIUM");
  const [status, setStatus] = useState<QuestionStatus>("DRAFT");
  const [explanation, setExplanation] = useState("");
  const [correctFeedback, setCorrectFeedback] = useState("");
  const [incorrectFeedback, setIncorrectFeedback] = useState("");
  const [allowRetry, setAllowRetry] = useState(true);
  const [maxAttempts, setMaxAttempts] = useState(3);

  // Type-specific state
  // Multiple Choice
  const [choices, setChoices] = useState<Array<{ id: string; text: string }>>([
    { id: "opt_a", text: "First option" },
    { id: "opt_b", text: "Second option" },
    { id: "opt_c", text: "Third option" },
    { id: "opt_d", text: "Fourth option" },
  ]);
  const [correctChoiceId, setCorrectChoiceId] = useState("opt_a");

  // Numeric
  const [numericAnswer, setNumericAnswer] = useState("");
  const [numericTolerance, setNumericTolerance] = useState(0);

  // Text
  const [textAnswer, setTextAnswer] = useState("");
  const [acceptableAnswersText, setAcceptableAnswersText] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);

  // True / False
  const [tfAnswer, setTfAnswer] = useState<boolean>(true);

  // Equation
  const [equationAnswer, setEquationAnswer] = useState("");

  // Matching
  const [matchingPairs, setMatchingPairs] = useState<Array<{ left: string; right: string }>>([
    { left: "-5", right: "5" },
    { left: "3", right: "-3" },
  ]);

  // Ordering
  const [orderingItems, setOrderingItems] = useState<string[]>([
    "-5", "-2", "0", "3"
  ]);

  // an answer tried before the pairs or items were changed no longer fits them
  useEffect(() => setTryAnswer(null), [type, matchingPairs, orderingItems]);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  useEffect(() => {
    async function loadMeta() {
      try {
        const [sRes, lRes] = await Promise.all([
          fetch("/api/skills"),
          fetch("/api/lessons"),
        ]);
        if (sRes.ok) {
          const sJson = await sRes.json();
          setSkills(sJson.data || []);
          // no skill is pre-selected: silently tagging every new question with the first skill would corrupt mastery evidence
        }
        if (lRes.ok) {
          const lJson = await lRes.json();
          setLessons(lJson.data || []);
        }
      } catch (e) {
        console.error("Meta loading error", e);
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    if (isNew) return;

    async function loadQuestion() {
      setLoading(true);
      try {
        const res = await fetch(`/api/questions/${questionId}`);
        if (!res.ok) {
          setError("Failed to load question.");
          setLoading(false);
          return;
        }

        const json = await res.json();
        const q = json.data;
        setType(q.type);
        setPrompt(q.prompt || "");
        setSkillId(q.skillId || "");
        setLessonId(q.lessonId || "");
        setDifficulty(q.difficulty || "MEDIUM");
        setStatus(q.status || "DRAFT");
        setExplanation(q.explanation || "");
        setCorrectFeedback(q.correctFeedback || "");
        setIncorrectFeedback(q.incorrectFeedback || "");
        setAllowRetry(q.allowRetry !== false);
        setMaxAttempts(q.maxAttempts || 3);

        // Parse questionData
        let qData: any = {};
        if (typeof q.questionData === "string") {
          try {
            qData = JSON.parse(q.questionData);
          } catch {
            qData = {};
          }
        } else if (q.questionData) {
          qData = q.questionData;
        }

        if (q.type === "MULTIPLE_CHOICE") {
          if (qData.choices) setChoices(qData.choices);
          if (qData.correctAnswer) setCorrectChoiceId(qData.correctAnswer);
        } else if (q.type === "NUMERIC_INPUT") {
          setNumericAnswer(String(qData.correctAnswer ?? ""));
          setNumericTolerance(qData.tolerance || 0);
        } else if (q.type === "TEXT_INPUT") {
          setTextAnswer(String(qData.correctAnswer ?? ""));
          if (Array.isArray(qData.acceptableAnswers)) {
            setAcceptableAnswersText(qData.acceptableAnswers.join(", "));
          }
          setCaseSensitive(Boolean(qData.caseSensitive));
        } else if (q.type === "TRUE_FALSE") {
          setTfAnswer(Boolean(qData.correctAnswer));
        } else if (q.type === "EQUATION") {
          setEquationAnswer(String(qData.correctAnswer ?? ""));
        } else if (q.type === "MATCHING") {
          if (Array.isArray(qData.matchingPairs)) setMatchingPairs(qData.matchingPairs);
        } else if (q.type === "ORDERING") {
          if (Array.isArray(qData.orderingItems)) setOrderingItems(qData.orderingItems);
        }
      } catch (err: any) {
        setError(err.message || "Error loading question");
      } finally {
        setLoading(false);
      }
    }

    loadQuestion();
  }, [questionId, isNew]);

  const assembleQuestionData = (): any => {
    switch (type) {
      case "MULTIPLE_CHOICE":
        return {
          choices,
          correctAnswer: correctChoiceId,
        };
      case "NUMERIC_INPUT":
        return {
          correctAnswer: numericAnswer,
          tolerance: numericTolerance,
        };
      case "TEXT_INPUT":
        return {
          correctAnswer: textAnswer,
          acceptableAnswers: acceptableAnswersText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          caseSensitive,
          trimWhitespace: true,
        };
      case "TRUE_FALSE":
        return {
          correctAnswer: tfAnswer,
        };
      case "EQUATION":
        return {
          correctAnswer: equationAnswer,
        };
      case "MATCHING":
        return {
          matchingPairs,
        };
      case "ORDERING":
        return {
          orderingItems,
        };
      default:
        return {};
    }
  };

  const handleSave = async (targetStatus?: QuestionStatus) => {
    if (!prompt.trim()) {
      setError("Question prompt cannot be blank.");
      return;
    }

    const effectiveStatus = targetStatus || status;
    if (!skillId && !lessonId && effectiveStatus === "PUBLISHED" &&
        !window.confirm("This question has no skill. Students can still answer it, but their answers will not count towards mastery, the difficult-skills view or recommendations. Publish anyway?")) {
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    const qData = assembleQuestionData();

    const payload = {
      type,
      prompt,
      skillId: skillId || null,
      lessonId: lessonId || null,
      difficulty,
      status: effectiveStatus,
      explanation,
      correctFeedback,
      incorrectFeedback,
      allowRetry,
      maxAttempts,
      questionData: qData,
    };

    try {
      const url = isNew ? "/api/questions" : `/api/questions/${questionId}`;
      const method = isNew ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save question.");
        setSaving(false);
        return;
      }

      setSuccess("Question successfully saved!");
      if (isNew && json.data?.id) {
        handleNav(`/teacher/questions/${json.data.id}/edit`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to save question.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageState loading title="Opening the question…" />;

  return (
    <StaffPage className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Question Bank", path: "/teacher/question-bank" }, { label: isNew ? "New Question" : "Edit Question" }]}
        onNavigate={handleNav}
        title={isNew ? "New Question" : "Edit Question"}
        beside={!isNew && <StatusPill status={status} />}
        text="Write the question, mark the correct answer, and add feedback that helps learners understand."
        actions={
          <>
            {!isNew && <button type="button" onClick={() => handleNav(`/teacher/questions/${questionId}/preview`)} className={btnOutline}><Eye className="w-4 h-4" />Preview and Test</button>}
            <button type="button" onClick={() => handleSave()} disabled={saving} className={btnPrimary}><Save className="w-4 h-4" />{saving ? "Saving…" : "Save Question"}</button>
          </>
        }
      />
      {error && <p role="alert" className={noteError}>{error}</p>}
      {success && <p role="status" className={noteOk}>{success}</p>}

      <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4 xl:space-y-5 min-w-0">
          <Panel title="Question">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-type" className={fieldLabel}>Question type</label>
                  <select id="q-type" value={type} onChange={(e) => { setType(e.target.value as QuestionType); setTryAnswer(null); }} className={selectField}>
                    {Object.entries(QUESTION_TYPE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="q-level" className={fieldLabel}>Level</label>
                  <select id="q-level" value={difficulty} onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)} className={selectField}>
                    {Object.entries(QUESTION_LEVEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="q-prompt" className={fieldLabel}>Question text</label>
                <textarea id="q-prompt" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Type the question here" className={textarea} />
                <p className="mt-1.5 text-sm text-slate-600">Put math between dollar signs. For example, <code className="rounded bg-[#EEF1FE] px-1.5 py-0.5 text-[13px] font-medium text-tuklas-topbar">{"$\\frac{3}{4}$"}</code> shows a fraction.</p>
              </div>
            </div>
          </Panel>

          <Panel title="Correct Answer">
            <AnswerFields
              type={type}
              choices={choices} setChoices={setChoices}
              correctChoiceId={correctChoiceId} setCorrectChoiceId={setCorrectChoiceId}
              numericAnswer={numericAnswer} setNumericAnswer={setNumericAnswer}
              numericTolerance={numericTolerance} setNumericTolerance={setNumericTolerance}
              textAnswer={textAnswer} setTextAnswer={setTextAnswer}
              acceptableAnswersText={acceptableAnswersText} setAcceptableAnswersText={setAcceptableAnswersText}
              caseSensitive={caseSensitive} setCaseSensitive={setCaseSensitive}
              tfAnswer={tfAnswer} setTfAnswer={setTfAnswer}
              equationAnswer={equationAnswer} setEquationAnswer={setEquationAnswer}
              matchingPairs={matchingPairs} setMatchingPairs={setMatchingPairs}
              orderingItems={orderingItems} setOrderingItems={setOrderingItems}
            />
          </Panel>

          <Panel title="Feedback for Learners">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label htmlFor="q-right" className={fieldLabel}>When the answer is correct</label><input id="q-right" type="text" value={correctFeedback} onChange={(e) => setCorrectFeedback(e.target.value)} placeholder="e.g. Great work! You used the sign rule well." className={field} /></div>
                <div><label htmlFor="q-wrong" className={fieldLabel}>Hint when the answer is wrong</label><input id="q-wrong" type="text" value={incorrectFeedback} onChange={(e) => setIncorrectFeedback(e.target.value)} placeholder="e.g. Compare the absolute values first." className={field} /></div>
              </div>
              <div>
                <label htmlFor="q-explain" className={fieldLabel}>Full explanation</label>
                <textarea id="q-explain" rows={3} value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Explain the solution step by step" className={textarea} />
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <label className="flex items-center gap-2.5 min-h-[42px] text-sm font-medium text-tuklas-topbar"><input type="checkbox" checked={allowRetry} onChange={(e) => setAllowRetry(e.target.checked)} className="w-[18px] h-[18px] accent-tuklas-primary" />Learners can try again after a mistake</label>
                {allowRetry && <label className="flex items-center gap-2.5 text-sm font-medium text-tuklas-topbar">Most tries<input type="number" min={1} max={10} value={maxAttempts} onChange={(e) => setMaxAttempts(parseInt(e.target.value, 10) || 1)} className={`${field} w-[72px]! text-center`} /></label>}
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-4 xl:space-y-5 min-w-0">
          <Panel title="Skill and Status">
            <div className="space-y-4">
              <div>
                <label htmlFor="q-skill" className={fieldLabel}>Skill</label>
                <select id="q-skill" data-testid="skill-select" value={skillId} onChange={(e) => setSkillId(e.target.value)} className={selectField}>
                  <option value="">Choose a skill…</option>
                  {groupSkillsByUnit(skills).map((g) => <optgroup key={g.key} label={g.label}>{g.skills.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup>)}
                </select>
              </div>
              <div>
                <label htmlFor="q-lesson" className={fieldLabel}>Lesson (optional)</label>
                <select id="q-lesson" data-testid="lesson-select" value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={selectField}>
                  <option value="">No lesson</option>
                  {/* a teacher can attach questions only to lessons they wrote (the server enforces it); admins to any */}
                  {lessons.filter((l) => user?.role === "ADMIN" || l.authorId === user?.id || l.id === lessonId).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                </select>
              </div>
              {!skillId && (
                <p data-testid="skill-warning" role="note" className={noteWarn}>
                  {lessonId ? "No skill chosen: the lesson's first skill will be used." : "No skill chosen: answers to this question cannot count towards mastery, difficult skills or recommendations."}
                </p>
              )}
              <div>
                <label htmlFor="q-status" className={fieldLabel}>Status</label>
                <select id="q-status" value={status} onChange={(e) => setStatus(e.target.value as QuestionStatus)} className={selectField}>
                  {Object.keys(CONTENT_STATUS).map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
                </select>
                <p className="mt-1.5 text-sm text-slate-600">Only published questions can be chosen for practice sets and assessments.</p>
              </div>
            </div>
          </Panel>

          <Panel title="How Learners See It" testId="question-preview">
            <QuestionRenderer key={type} question={{ id: questionId || "new", type, prompt: prompt || "Your question will show here.", questionData: assembleQuestionData() }} value={tryAnswer} onChange={setTryAnswer} />
          </Panel>
        </div>
      </div>
    </StaffPage>
  );
}
