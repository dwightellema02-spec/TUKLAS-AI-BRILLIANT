import React from "react";
import { Target } from "lucide-react";
import { oneDecimal, SkillGains, signed } from "@/components/teacher/assessments/SkillGains";
import { Panel, PanelLink } from "@/components/ui/Panel";
import { StatTile } from "@/components/ui/StatTile";
import { noteError, selectField } from "@/components/ui/styles";
import type { PrePostComparisonResult } from "@/lib/research/research-types";
import type { TeacherAssessment } from "@/lib/teacher/use-assessments";

const people = (n: number) => `${n} learner${n === 1 ? "" : "s"}`;
const chooser = "flex items-center gap-2.5 text-sm font-medium text-slate-700 min-w-0 flex-1";

/** The averages of a pre-test and a post-test side by side. The two tests are the pair that belongs together, until the teacher picks others. */
export function TestComparison({ tests, pre, post, onPre, onPost, data, error, loading, onChart }: {
  tests: TeacherAssessment[] | null;
  pre: string;
  post: string;
  onPre: (id: string) => void;
  onPost: (id: string) => void;
  data: PrePostComparisonResult | null;
  error: string | null;
  loading: boolean;
  onChart: () => void;
}) {
  const given = (type: string) => (tests ?? []).filter((t) => t.type === type && t.status !== "DRAFT");
  const pres = given("PRE_TEST"), posts = given("POST_TEST");
  const diff = data?.comparison.scoreDifferencePoints ?? null;
  const change = data?.comparison.relativeGrowthPercent ?? null;
  const average = (test: PrePostComparisonResult["preTest"]) => (test.averageScorePercent === null ? "No data" : `${oneDecimal(test.averageScorePercent)}%`);
  return (
    <Panel icon={<Target />} title={<>Pre-Test and <span className="whitespace-nowrap">Post-Test</span></>} action={<PanelLink onClick={onChart}>Score chart</PanelLink>} testId="research-comparison">
      {!tests ? (
        <p role="status" className="text-sm text-slate-600">Loading your tests...</p>
      ) : pres.length === 0 || posts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">No data yet. A comparison needs one published pre-test and one published post-test. You can build them on the Assessments page.</p>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-x-5 gap-y-2.5">
            <label className={chooser}><span className="w-[66px] shrink-0">Pre-test</span><select data-testid="research-pre" value={pre} onChange={(e) => onPre(e.target.value)} className={`${selectField} min-w-0`}><option value="">Choose...</option>{pres.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
            <label className={chooser}><span className="w-[66px] shrink-0">Post-test</span><select data-testid="research-post" value={post} onChange={(e) => onPost(e.target.value)} className={`${selectField} min-w-0`}><option value="">Choose...</option>{posts.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
          </div>
          {error && <p role="alert" className={`${noteError} mt-4`}>{error}</p>}
          {(!pre || !post) && <p className="mt-4 rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">Choose the pre-test and the post-test that belong together.</p>}
          {loading && <p role="status" className="mt-4 text-sm text-slate-600">Comparing the results...</p>}
          {data && (
            <div className="mt-4">
              <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-3">
                <StatTile label="Pre-Test Average" value={average(data.preTest)}>{people(data.preTest.totalStudents)}</StatTile>
                <StatTile label="Post-Test Average" value={average(data.postTest)}>{people(data.postTest.totalStudents)}</StatTile>
                <StatTile className="max-lg:col-span-2" label="Difference" tone={!diff ? "plain" : diff > 0 ? "up" : "down"} value={diff === null ? "Not enough data" : `${signed(diff)} points`}>{change === null ? "Post-test minus pre-test" : `${signed(change)}% compared with the pre-test`}</StatTile>
              </div>
              <p className="mt-3 mb-4 text-sm text-slate-600 leading-relaxed">{data.comparison.description}</p>
              {data.skillBreakdown.length > 0 && <SkillGains skills={data.skillBreakdown} />}
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
