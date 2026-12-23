import React, { useMemo } from "react";
import { ArrowRightLeft } from "lucide-react";
import { ScoreRangeChart } from "@/components/teacher/assessments/ScoreRangeChart";
import { Panel } from "@/components/ui/Panel";
import { StatTile } from "@/components/ui/StatTile";
import { btnOutline, noteError, selectField, tableWrap, td, th, tr } from "@/components/ui/styles";
import type { CompetencyInfo } from "@/lib/curriculum/competency-list";
import { countByRange, useComparison } from "@/lib/teacher/comparison";
import type { AssessmentResults, TeacherAssessment } from "@/lib/teacher/use-assessments";

const one = (n: number) => String(Number(n.toFixed(1)));
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${one(Math.abs(n))}`;

export interface ComparisonPanelProps {
  classId: string;
  className: string;
  learners: Set<string> | null;
  list: TeacherAssessment[];
  results: Record<string, AssessmentResults | "error">;
  competencies: CompetencyInfo[];
  pre: string;
  post: string;
  onPre: (id: string) => void;
  onPost: (id: string) => void;
  onBuild: (type: "PRE_TEST" | "POST_TEST") => void;
}

/** One class's pre-test beside its post-test: averages, learners per score range and the change in each skill. */
export function ComparisonPanel({ classId, className, learners, list, results, competencies, pre, post, onPre, onPost, onBuild }: ComparisonPanelProps) {
  const pres = list.filter((x) => x.type === "PRE_TEST" && x.status !== "DRAFT");
  const posts = list.filter((x) => x.type === "POST_TEST" && x.status !== "DRAFT");
  const { data, error, loading } = useComparison(classId, pre, post);

  const scores = useMemo(() => {
    const of = (id: string) => { const r = results[id]; return r && r !== "error" && learners ? r.students.filter((s) => learners.has(s.studentId) && s.scorePercent !== null) : null; };
    const a = of(pre), b = of(post);
    return a && b ? { pre: countByRange(a.map((s) => s.scorePercent!)), post: countByRange(b.map((s) => s.scorePercent!)), both: a.filter((s) => b.some((t) => t.studentId === s.studentId)).length } : null;
  }, [results, learners, pre, post]);
  const codeOf = (skillId: string) => competencies.find((c) => c.skillIds.includes(skillId));

  const heading = <h2 className="text-lg sm:text-[19px] font-semibold text-tuklas-topbar">Pre-Test vs. Post-Test Comparison{className ? ` (${className})` : ""}</h2>;
  if (!classId || pres.length === 0 || posts.length === 0) {
    return (
      <section aria-label="Pre-test and post-test comparison">
        {heading}
        <div className="mt-3 bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-6 py-10 text-center">
          <span aria-hidden="true" className="mx-auto w-12 h-12 rounded-full bg-[#E7EEFD] text-tuklas-primary flex items-center justify-center"><ArrowRightLeft className="w-6 h-6" /></span>
          <p className="mt-3 text-base font-bold text-tuklas-topbar">{classId ? "Nothing to compare yet" : "Create a class first"}</p>
          <p className="mt-1 mx-auto max-w-md text-sm text-slate-600 leading-relaxed">{classId ? "Publish and assign one pre-test before the lessons and one post-test after them. When learners have taken both, their averages and the change in each skill appear here." : "A comparison is always for one class."}</p>
          {classId && (
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {pres.length === 0 && <button type="button" onClick={() => onBuild("PRE_TEST")} className={btnOutline}>Build a pre-test</button>}
              {posts.length === 0 && <button type="button" onClick={() => onBuild("POST_TEST")} className={btnOutline}>Build a post-test</button>}
            </div>
          )}
        </div>
      </section>
    );
  }

  const pointsOf = (id: string) => list.find((a) => a.id === id)?.totalPoints ?? null;
  const total = { pre: pointsOf(pre), post: pointsOf(post) };
  const raw = (percent: number | null | undefined, points: number | null) => (percent === null || percent === undefined || !points ? null : (percent / 100) * points);
  const rawPre = raw(data?.preTest.averageScorePercent, total.pre), rawPost = raw(data?.postTest.averageScorePercent, total.post);
  const diff = data?.comparison.scoreDifferencePoints ?? null;
  const skills = data?.skillBreakdown ?? [];
  const widest = Math.max(50, ...skills.map((s) => Math.abs(s.pointChange)));
  const chooser = "flex items-center gap-2 text-sm text-slate-700 min-w-0 flex-1 sm:flex-none";

  return (
    <section aria-label="Pre-test and post-test comparison" data-testid="compare-panel" className="space-y-5">
      <div>
        {heading}
        <Panel className="mt-3" headingLevel={3} title="Pre-Test vs. Post-Test Performance Overview">
          <div className="flex flex-col sm:flex-row flex-wrap gap-x-5 gap-y-2.5">
            <label className={chooser}><span className="w-[70px] sm:w-auto shrink-0 font-medium">Pre-test</span><select data-testid="cmp-pre" value={pre} onChange={(e) => onPre(e.target.value)} className={`${selectField} sm:max-w-[270px]`}><option value="">Choose…</option>{pres.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
            <label className={chooser}><span className="w-[70px] sm:w-auto shrink-0 font-medium">Post-test</span><select data-testid="cmp-post" value={post} onChange={(e) => onPost(e.target.value)} className={`${selectField} sm:max-w-[270px]`}><option value="">Choose…</option>{posts.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
          </div>
          {error && <p role="alert" className={`${noteError} mt-4`}>{error}</p>}
          {(!pre || !post) && <p className="mt-4 rounded-xl border border-dashed border-[#C9D3EA] px-4 py-8 text-center text-sm text-slate-600">Choose the pre-test and the post-test that belong together.</p>}
          {loading && <p role="status" className="mt-4 text-sm text-slate-600">Comparing the results...</p>}

          {data && (
            <div data-testid="cmp-result" className="mt-4">
              <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
                <StatTile label="Pre-Test Mean Score" value={rawPre === null ? "–" : `${one(rawPre)} / ${total.pre}`}>{data.preTest.averageScorePercent === null ? "No graded result yet" : <><abbr title="Mean percentage score" className="no-underline">{one(data.preTest.averageScorePercent)}% MPS</abbr> (before)</>}</StatTile>
                <StatTile label="Post-Test Mean Score" value={rawPost === null ? "–" : `${one(rawPost)} / ${total.post}`}>{data.postTest.averageScorePercent === null ? "No graded result yet" : <><abbr title="Mean percentage score" className="no-underline">{one(data.postTest.averageScorePercent)}% MPS</abbr> (after)</>}</StatTile>
                <StatTile label="Net Learning Gain" tone={diff === null || diff === 0 ? "plain" : diff > 0 ? "up" : "down"} value={diff === null ? "–" : `${signed(diff)}% MPS`}>Post-test minus pre-test{diff !== null && total.pre === total.post && rawPre !== null && rawPost !== null ? ` (${signed(rawPost - rawPre)} points)` : ""}</StatTile>
                <StatTile label="Tested Learners" value={scores && learners ? `${scores.both} / ${learners.size}` : "–"}>{scores && learners && learners.size > 0 ? `${Math.round((scores.both / learners.size) * 100)}% took both tests` : "Learners who took both tests"}</StatTile>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{data.comparison.description}</p>
              {scores && data.comparison.observedTrend !== "INSUFFICIENT_DATA" && (
                <>
                  <h4 className="mt-5 text-base sm:text-[17px] font-semibold text-tuklas-topbar">Learner Distribution by Score Range (Pre vs. Post)</h4>
                  <ScoreRangeChart pre={scores.pre} post={scores.post} />
                </>
              )}
            </div>
          )}
        </Panel>
      </div>

      {skills.length > 0 && (
        <Panel headingLevel={3} title="Learning Gains by Skill (DepEd MATATAG Competencies)" testId="cmp-skills">
          <div className={tableWrap}>
            <table className="w-full min-w-[640px]">
              <thead><tr><th className={th}>Skill and competency</th><th className={th}>Pre-Score (%)</th><th className={th}>Post-Score (%)</th><th className={th}>Gain</th><th className={`${th} w-[34%]`}>Growth</th></tr></thead>
              <tbody>
                {skills.map((s) => {
                  const c = codeOf(s.skillId);
                  const up = s.pointChange >= 0;
                  return (
                    <tr key={s.skillId} className={tr}>
                      <td className={td}><span className="block font-medium text-slate-900">{s.skillTitle}</span>{c && <span className="block text-[13px] text-slate-600" title={c.statement}>{c.code}</span>}</td>
                      <td className={td}>{one(s.preAccuracy)}%</td>
                      <td className={td}>{one(s.postAccuracy)}%</td>
                      <td className={`${td} font-medium ${s.pointChange === 0 ? "" : up ? "text-[#15803D]!" : "text-[#B42318]!"}`}>{signed(s.pointChange)}%</td>
                      <td className={td}>
                        <span aria-hidden="true" className="flex items-center gap-2.5">
                          <span className="h-3.5 rounded-[4px]" style={{ width: `${Math.max(1, (Math.abs(s.pointChange) / widest) * 78)}%`, backgroundColor: s.pointChange === 0 ? "#94A3B8" : up ? "#22A05B" : "#DC2626" }} />
                          <span className={`text-[13px] font-medium ${s.pointChange === 0 ? "text-slate-700" : up ? "text-[#15803D]" : "text-[#B42318]"}`}>{signed(s.pointChange)}%</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] text-slate-600">Only skills that both tests measured. The gain is in percentage points. It shows what changed, not why it changed.</p>
        </Panel>
      )}
    </section>
  );
}
