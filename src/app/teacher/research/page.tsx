import React, { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AccuracyByDay } from "@/components/teacher/research/AccuracyByDay";
import { DataFiles } from "@/components/teacher/research/DataFiles";
import { DifficultSkills } from "@/components/teacher/research/DifficultSkills";
import { LearnerMeasures } from "@/components/teacher/research/LearnerMeasures";
import { CommonMistakes, HowItWorks, TutorChats } from "@/components/teacher/research/SideCards";
import { TestComparison } from "@/components/teacher/research/TestComparison";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { btnOutline, selectField } from "@/components/ui/styles";
import { useAuth } from "@/lib/auth/auth-context";
import { findPair, useComparison } from "@/lib/teacher/comparison";
import { useLearnerMeasures, useResearchLists, useResearchView } from "@/lib/teacher/use-research";

export default function TeacherResearchPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const go = (p: string) => (onNavigate ? onNavigate(p) : (window.location.pathname = p));
  const isAdmin = useAuth().user?.role === "ADMIN";
  const everyone = isAdmin ? "All learners" : "All my learners";

  const [classId, setClassId] = useState("");
  const [version, setVersion] = useState(0);
  const { classes, tests, learners, total } = useResearchLists(classId, version);
  const { view, loading } = useResearchView(classId, version);

  // the learner belongs to the class that was open when they were chosen
  const [chosen, setChosen] = useState({ classId: "", id: "" });
  const learnerId = chosen.classId === classId ? chosen.id : "";
  const profile = useLearnerMeasures(learnerId, version);

  // the two tests to compare: the pair that belongs together, until the teacher picks others
  const [picked, setPicked] = useState<{ classId: string; pre?: string; post?: string }>({ classId: "" });
  const mine = picked.classId === classId ? picked : { classId };
  const pair = useMemo(() => findPair(tests ?? [], classId || null), [tests, classId]);
  const pre = mine.pre ?? pair.pre, post = mine.post ?? pair.post;
  const comparison = useComparison(classId || null, pre, post, version);

  const who = `${classes?.find((c) => c.id === classId)?.name ?? everyone}${total === null ? "" : ` (${total} learner${total === 1 ? "" : "s"})`}`;
  const waiting = <div role="status" className="bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-5 py-8 text-center text-sm text-slate-600">Loading the results...</div>;
  const column = "space-y-4 xl:space-y-5 min-w-0";
  return (
    <StaffPage>
      <StaffHead
        title="Research Analytics • Grade 7 Mathematics"
        text="Coded data files for your study, and what the answers show so far"
        actions={
          <>
            <label className="flex items-center gap-2.5 text-sm font-semibold text-tuklas-topbar min-w-0 max-sm:flex-1">
              Class
              <select data-testid="research-class" value={classId} onChange={(e) => setClassId(e.target.value)} className={`${selectField} sm:w-auto! min-w-0 sm:min-w-[180px] sm:max-w-[260px] font-normal`}>
                <option value="">{everyone}</option>
                {(classes ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setVersion((v) => v + 1)} disabled={loading} className={btnOutline}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />Refresh</button>
          </>
        }
      />

      <DataFiles className="mt-5 xl:mt-7" classId={classId} rmaClassId={classId || (classes?.length === 1 ? classes[0].id : "")} who={who} pre={pre} post={post} total={total} most={isAdmin && !classId ? 200 : 300} />

      <div aria-busy={loading} className={`mt-4 xl:mt-5 grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start transition-opacity ${loading && view ? "opacity-60" : ""}`}>
        <div className={column}>
          <TestComparison tests={tests} pre={pre} post={post} onPre={(id) => setPicked({ ...mine, pre: id })} onPost={(id) => setPicked({ ...mine, post: id })} {...comparison} onChart={() => go("/teacher/assessments")} />
          <LearnerMeasures learners={learners} total={total} learnerId={learnerId} onLearner={(id) => setChosen({ classId, id })} profile={profile} onOpen={(id) => go(`/teacher/students/${id}`)} />
          {view ? <DifficultSkills skills={view.skills} /> : waiting}
          {view && <AccuracyByDay days={view.days} />}
        </div>
        <div className={column}>
          <HowItWorks />
          {view && <CommonMistakes mistakes={view.mistakes} />}
          {view && <TutorChats chats={view.chats} />}
        </div>
      </div>
    </StaffPage>
  );
}
