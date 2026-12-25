import React, { useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/Panel";
import { btnLink, btnPrimary, field, fieldLabel, selectField } from "@/components/ui/styles";
import { pickQuestions, topicsOf, typeSummary } from "@/lib/teacher/question-picks";
import { ASSESSMENT_KINDS, AssessmentDraft, Assessments, EMPTY_ASSESSMENT } from "@/lib/teacher/use-assessments";

/** Make an assessment on one competency and give it to a class in one step. The teacher can open the chosen questions first. */
export function QuickBuilder({ data, classId, onReview }: { data: Assessments; classId: string; onReview: (draft: AssessmentDraft) => void }) {
  const { questions, competencies, classes, busy, createPublishAssign } = data;
  const [title, setTitle] = useState("");
  const [type, setType] = useState("POST_TEST");
  const [topicId, setTopicId] = useState("");
  const [count, setCount] = useState("10");
  const [draw, setDraw] = useState(0);
  const [toClass, setToClass] = useState(classId);
  const [due, setDue] = useState("");
  useEffect(() => { setToClass(classId); }, [classId]);

  const topics = useMemo(() => topicsOf(questions, competencies), [questions, competencies]);
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];
  const wanted = Math.min(Number(count) || 0, topic?.questions.length ?? 0);
  const picked = useMemo(() => (topic ? pickQuestions(topic.questions, wanted, draw) : []), [topic, wanted, draw]);
  const draft: AssessmentDraft = { ...EMPTY_ASSESSMENT, title: title.trim(), type, picked: Object.fromEntries(picked.map((q) => [q.id, 1])) };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await createPublishAssign(draft, toClass, due)) { setTitle(""); setDue(""); setDraw((d) => d + 1); }
  };

  return (
    <Panel headingLevel={3} title="Build & Assign New Assessment" testId="quick-builder">
      {topics.length === 0 ? <p className="text-sm text-slate-600 leading-relaxed">There are no published questions yet. Publish some in the question bank first.</p> : (
        <form onSubmit={submit} className="space-y-3.5">
          <div><label htmlFor="quick-title" className={fieldLabel}>Title</label><input id="quick-title" required minLength={3} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 2 Post-Test: Percentages" className={field} /></div>
          <div><label htmlFor="quick-type" className={fieldLabel}>Type</label><select id="quick-type" value={type} onChange={(e) => setType(e.target.value)} className={selectField}>{ASSESSMENT_KINDS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div><label htmlFor="quick-topic" className={fieldLabel}>DepEd MATATAG Competency</label><select id="quick-topic" value={topic?.id ?? ""} onChange={(e) => setTopicId(e.target.value)} className={selectField}>{topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
          <div>
            <label htmlFor="quick-count" className={fieldLabel}>Questions</label>
            <div className="flex items-center gap-2.5 text-sm text-slate-700"><input id="quick-count" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, "").slice(0, 2))} className={`${field} w-16! text-center`} /> of {topic?.questions.length ?? 0} published on this competency</div>
            {picked.length > 0 && (
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {picked.length} item{picked.length === 1 ? "" : "s"} ({typeSummary(picked)}).{" "}
                <button type="button" onClick={() => setDraw((d) => d + 1)} className={`${btnLink} min-h-[28px]!`}>Draw others</button>{" or "}
                <button type="button" onClick={() => onReview(draft)} className={`${btnLink} min-h-[28px]!`}>see and edit them</button>
              </p>
            )}
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-1 min-[90rem]:grid-cols-2">
            <div><label htmlFor="quick-class" className={fieldLabel}>Assign to</label><select id="quick-class" required value={toClass} onChange={(e) => setToClass(e.target.value)} className={selectField}>{(classes ?? []).length === 0 && <option value="">You have no classes</option>}{(classes ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label htmlFor="quick-due" className={fieldLabel}>Target Due Date</label><input id="quick-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={field} /></div>
          </div>
          <button type="submit" disabled={busy || draft.title.length < 3 || picked.length === 0 || !toClass} className={`${btnPrimary} w-full`}>{busy ? "Working..." : "Publish & Assign Assessment"}</button>
        </form>
      )}
    </Panel>
  );
}
