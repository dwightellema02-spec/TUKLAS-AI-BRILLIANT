import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, ClipboardCheck, FileText, LineChart, Plus } from "lucide-react";
import { AssessmentBank } from "@/components/teacher/assessments/AssessmentBank";
import { AssessmentBuilder } from "@/components/teacher/assessments/AssessmentBuilder";
import { AssignDialog } from "@/components/teacher/assessments/AssignDialog";
import { AssignedStatusCard, AssignedTable } from "@/components/teacher/assessments/AssignedStatus";
import { ComparisonPanel } from "@/components/teacher/assessments/ComparisonPanel";
import { ItemAnalysis } from "@/components/teacher/assessments/ItemAnalysis";
import { QuickBuilder } from "@/components/teacher/assessments/QuickBuilder";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnOutline, btnPrimary, noteError, noteOk, selectField } from "@/components/ui/styles";
import { findPair } from "@/lib/teacher/comparison";
import { AssessmentDraft, EMPTY_ASSESSMENT, TeacherAssessment, useAssessmentResults, useAssessments, useClassLearnerIds } from "@/lib/teacher/use-assessments";

const TABS = ["compare", "builder", "assigned", "items"] as const;
type AssessmentTab = (typeof TABS)[number];

/** "Grade 7 - Sampaguita" is written as "Section Sampaguita"; other class names stay as they are. */
const sectionName = (name: string) => {
  const rest = name.replace(/^grade\s*\d+\s*[-–—:]\s*/i, "");
  return rest === name || /^section\b/i.test(rest) ? rest : `Section ${rest}`;
};

const rank = (id: string, pre: string, post: string) => (id === pre ? 0 : id === post ? 1 : 2);

const tabFromAddress = (): AssessmentTab => {
  const t = new URLSearchParams(window.location.search).get("tab");
  return TABS.includes(t as AssessmentTab) ? (t as AssessmentTab) : "compare";
};

export default function TeacherAssessmentsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const go = (p: string) => (onNavigate ? onNavigate(p) : (window.location.pathname = p));
  const data = useAssessments();
  const { list, classes, competencies, error, notice } = data;

  const [tab, setTabState] = useState<AssessmentTab>(tabFromAddress);
  const setTab = (t: AssessmentTab) => {
    setTabState(t);
    window.history.replaceState(window.history.state, "", t === "compare" ? window.location.pathname : `${window.location.pathname}?tab=${t}`);
  };
  const [chosenClass, setChosenClass] = useState("");
  const classId = chosenClass || classes?.[0]?.id || "";
  const theClass = classes?.find((c) => c.id === classId);
  const learners = useClassLearnerIds(classId);

  const [building, setBuilding] = useState(false);
  const [draft, setDraft] = useState<AssessmentDraft>(EMPTY_ASSESSMENT);
  const openBuilder = (d: AssessmentDraft | null) => { if (d) setDraft(d); setBuilding(true); setTab("builder"); data.setNotice(null); window.scrollTo({ top: 0 }); };
  const [assigning, setAssigning] = useState<{ start: TeacherAssessment | null } | null>(null);
  const openAssign = (start: TeacherAssessment | null) => { data.setNotice(null); setAssigning({ start }); };

  const assigned = useMemo(() => (list ?? []).filter((a) => a.status === "PUBLISHED" && (a.assignedClassIds ?? []).includes(classId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [list, classId]);

  // the two tests to compare: the pair that belongs together, until the teacher picks others
  const [picked, setPicked] = useState<{ classId: string; pre?: string; post?: string }>({ classId: "" });
  const pair = useMemo(() => findPair(list ?? [], classId), [list, classId]);
  const mine = picked.classId === classId ? picked : { classId };
  const pre = mine.pre ?? pair.pre, post = mine.post ?? pair.post;

  /** For the side card: the two compared tests first, then the newest ones. */
  const forCard = useMemo(() => [...assigned].sort((a, b) => rank(a.id, pre, post) - rank(b.id, pre, post)), [assigned, pre, post]);

  const [itemsOf, setItemsOf] = useState("");
  const itemsId = (assigned.some((a) => a.id === itemsOf) && itemsOf) || assigned[0]?.id || "";
  const showItems = (id: string) => { setItemsOf(id); setTab("items"); window.scrollTo({ top: 0 }); };

  const wanted = useMemo(() => [...new Set([...(tab === "compare" ? forCard.slice(0, 3).map((a) => a.id) : tab === "assigned" ? assigned.map((a) => a.id) : tab === "items" ? [itemsId] : []), ...(tab === "compare" ? [pre, post] : [])])].filter(Boolean), [tab, assigned, forCard, itemsId, pre, post]);
  const results = useAssessmentResults(wanted, list);
  useEffect(() => { if (notice) window.scrollTo({ top: 0, behavior: "smooth" }); }, [notice]);

  if (!list) return <PageState loading={!error} title={error ? "The assessments did not load" : "Loading your assessments..."} text={error ?? undefined} onRetry={data.load} />;

  const items = results[itemsId];
  const theItems = assigned.find((a) => a.id === itemsId);
  const label = (Icon: typeof BarChart3, text: string) => <span className="inline-flex items-center gap-2.5"><Icon aria-hidden="true" className="w-[18px] h-[18px]" />{text}</span>;

  return (
    <StaffPage>
      <StaffHead
        title="Assessments Management • Grade 7 Mathematics"
        text="Build, assign, view results, and compare Pre-Test vs. Post-Test performance"
        actions={
          <>
            <label className="flex items-center h-[42px] max-w-full rounded-lg border border-[#C9D3EA] bg-white pl-3.5 text-sm text-tuklas-topbar focus-within:border-tuklas-primary focus-within:ring-2 focus-within:ring-tuklas-primary/20">
              <span className="shrink-0">Section:</span>
              <select data-testid="cmp-class" value={classId} onChange={(e) => setChosenClass(e.target.value)} className="tuklas-select h-full min-w-0 max-w-[330px] xl:max-[89.9rem]:max-w-[225px] pl-1.5 bg-transparent rounded-lg focus:outline-none">
                {(classes ?? []).length === 0 && <option value="">No class yet</option>}
                {(classes ?? []).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.totalStudents} Learner{c.totalStudents === 1 ? "" : "s"})</option>)}
              </select>
            </label>
            <button type="button" onClick={() => openBuilder(null)} className={btnOutline}><Plus className="w-4 h-4" />Build Assessment</button>
            <button type="button" onClick={() => openAssign(null)} className={btnPrimary}>Assign Assessment</button>
          </>
        }
      />

      <Tabs
        className="mt-5 xl:mt-7"
        label="Assessment screens"
        idBase="assessments"
        value={tab}
        onChange={setTab}
        items={[
          { id: "compare", label: label(BarChart3, "Pre- vs. Post-Test Comparison") },
          { id: "builder", label: label(FileText, "Assessment Builder & Bank") },
          { id: "assigned", label: label(ClipboardCheck, `Assigned Assessments (${assigned.length})`) },
          { id: "items", label: label(LineChart, "Item Analysis & Analytics") },
        ]}
      />

      {notice && <p role={notice.ok ? "status" : "alert"} data-testid="notice" className={`mt-4 ${notice.ok ? noteOk : noteError}`}>{notice.text}</p>}

      <TabPanel idBase="assessments" value={tab} className="mt-5">
        {tab === "compare" && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-6 xl:grid-cols-[minmax(0,2.04fr)_minmax(0,1fr)] items-start">
            <ComparisonPanel
              classId={classId}
              className={theClass ? sectionName(theClass.name) : ""}
              learners={learners}
              list={list}
              results={results}
              competencies={competencies}
              pre={pre}
              post={post}
              onPre={(id) => setPicked({ ...mine, pre: id })}
              onPost={(id) => setPicked({ ...mine, post: id })}
              onBuild={(type) => openBuilder({ ...EMPTY_ASSESSMENT, type })}
            />
            <div className="space-y-6">
              <section aria-label="Assigned assessments status">
                <h2 className="mb-3 text-lg sm:text-[19px] font-semibold text-tuklas-topbar">Assigned Assessments Status</h2>
                <AssignedStatusCard
                  assigned={forCard}
                  results={results}
                  learners={learners}
                  onItems={showItems}
                  onCompare={(id) => (id === post && pre ? () => document.querySelector("[data-testid=compare-panel]")?.scrollIntoView({ behavior: "smooth" }) : null)}
                  onShowAll={() => setTab("assigned")}
                />
              </section>
              <section aria-label="Quick assessment builder">
                <h2 className="mb-3 text-lg sm:text-[19px] font-semibold text-tuklas-topbar">Quick Assessment Builder</h2>
                <QuickBuilder data={data} classId={classId} onReview={openBuilder} />
              </section>
            </div>
          </div>
        )}

        {tab === "builder" && (
          <div className="space-y-5">
            {building && <AssessmentBuilder data={data} draft={draft} setDraft={setDraft} onClose={(saved) => { setBuilding(false); if (saved) setDraft(EMPTY_ASSESSMENT); }} />}
            <AssessmentBank data={data} onBuild={() => (building ? setBuilding(false) : openBuilder(null))} onAssign={openAssign} onResults={(a) => go(`/teacher/assessments/${a.id}`)} />
          </div>
        )}

        {tab === "assigned" && <AssignedTable assigned={assigned} results={results} learners={learners} onItems={showItems} onAssign={openAssign} className={theClass ? sectionName(theClass.name) : ""} classCount={classes?.length ?? 0} />}

        {tab === "items" && (assigned.length === 0 ? (
          <PageState icon={<LineChart />} title="No results to show yet" text="When this class has an assessment, you see here how many learners got each question right." action={<button type="button" onClick={() => openAssign(null)} className={btnPrimary}>Assign Assessment</button>} />
        ) : (
          <div className="space-y-5">
            <label className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-semibold text-tuklas-topbar">Assessment
              <select value={itemsId} onChange={(e) => setItemsOf(e.target.value)} className={`${selectField} w-auto! max-w-full font-normal`}>{assigned.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
            </label>
            {items === "error" ? <p role="alert" className={noteError}>The results did not load. Please try again.</p> : !items || !learners ? <p role="status" className="text-sm text-slate-600">Loading the results...</p> : <ItemAnalysis key={itemsId} data={items} learners={learners} moreClasses={(theItems?.assignedClassIds ?? []).length > 1} />}
          </div>
        ))}
      </TabPanel>

      {assigning && <AssignDialog data={data} start={assigning.start} classId={classId} onClose={() => setAssigning(null)} />}
    </StaffPage>
  );
}
