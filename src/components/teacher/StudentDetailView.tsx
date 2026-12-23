import React, { ReactNode } from "react";
import { Award, ChartNoAxesColumn, ClipboardCheck, Compass, GraduationCap, HeartHandshake, Target, TriangleAlert } from "lucide-react";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { Chip, StaffHead } from "@/components/shared/shell/StaffPage";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { Panel } from "@/components/ui/Panel";
import { StatTile } from "@/components/ui/StatTile";
import { btnPrimary, tableWrap, td, th, tr } from "@/components/ui/styles";
import { assessmentTypeLabel } from "@/lib/assessment/type-label";
import { activityTitle, decisionName, mistakeName, plainReason } from "@/lib/teacher/plain-names";
import type { StudentDetailDTO } from "@/lib/teacher/teacher-types";

export interface StudentDetailViewProps {
  detail: StudentDetailDTO;
  onBack: () => void;
  onNavigateSkill?: (skillId: string) => void;
  onNavigateLesson?: (lessonId: string) => void;
  /** Opens the page with the full evidence, the mistake patterns and the teacher's overrides. */
  onOpenInsights?: () => void;
  /** The AI Tutor's requests for help, shown under the support card. */
  flags?: ReactNode;
}

const pill = "shrink-0 inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap";
const empty = "text-sm text-slate-600";

/** One learner as the teacher sees them: why they may need help, where they are, their skills, practice and tests. */
export function StudentDetailView({ detail, onBack, onOpenInsights, flags }: StudentDetailViewProps) {
  const { student, currentLesson, learningPathNodes, masteries, mistakePatterns, adaptiveRecommendations, recentPractice, assessmentResults, support, tutorUse } = detail;
  const finished = learningPathNodes.filter((n) => n.state === "COMPLETED").length;
  const strong = masteries.filter((m) => m.status === "PROFICIENT" || m.status === "MASTERED").length;
  const skillName = (id?: string | null) => masteries.find((m) => m.skillId === id)?.skillTitle;

  return (
    <div className="space-y-4 xl:space-y-5">
      <StaffHead
        crumbs={[{ label: "Students", path: "/teacher/students" }, { label: student.name }]}
        onNavigate={onBack}
        title={<span className="flex items-center gap-3.5"><span aria-hidden="true" className="w-12 h-12 rounded-full bg-white border border-[#C9D9F9] text-tuklas-primary text-base font-bold flex items-center justify-center shrink-0">{initialsOf(student.name)}</span>{student.name}</span>}
        chips={<>
          <Chip>{student.email}</Chip>
          {student.classrooms.map((c) => <Chip key={c.id} icon={<GraduationCap />}>{c.name}</Chip>)}
          {student.classrooms.length === 0 && <Chip>Grade {student.gradeLevel}</Chip>}
        </>}
        actions={onOpenInsights && <button type="button" onClick={onOpenInsights} className={btnPrimary}><ChartNoAxesColumn className="w-4 h-4" />Detailed Insights and Overrides</button>}
      />

      {support && (
        <section data-testid="student-support" className={`rounded-2xl border shadow-card p-4 sm:p-5 ${support.severity === "HIGH" ? "border-[#F3C1BD] bg-[#FEF6F5]" : "border-[#F3D48B] bg-[#FFF8E6]"}`}>
          <h2 className="flex items-center gap-2.5 text-[17px] sm:text-lg font-bold text-tuklas-topbar leading-tight"><HeartHandshake aria-hidden="true" className="w-[22px] h-[22px] shrink-0" />Why This Learner May Need Support</h2>
          <ul className="mt-2.5 list-disc pl-5 space-y-1 text-[15px] text-slate-800 leading-snug marker:text-slate-400">{(support.evidence ?? [support.details]).map((e, i) => <li key={i}>{e}</li>)}</ul>
          <p className="mt-3 rounded-xl border border-[#C9D9F9] bg-white px-4 py-3 text-[15px] text-[#1E3A8A] leading-snug"><b>Suggested next step:</b> {support.suggestedAction}</p>
        </section>
      )}
      {flags}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 xl:gap-4">
        <div className="max-sm:col-span-2 rounded-xl border border-[#D9E2F5] bg-white px-4 py-3.5 min-w-0">
          <p className="text-sm font-medium text-tuklas-topbar">Current Lesson</p>
          {currentLesson ? (
            <>
              <p className="mt-1.5 text-[15px] font-semibold text-tuklas-topbar leading-snug line-clamp-2" title={currentLesson.title}>{currentLesson.title}</p>
              <p className="mt-2 flex items-center gap-2.5 text-sm text-slate-600">
                <span aria-hidden="true" className="flex-1 h-2 rounded-full bg-[#DCE5F7] overflow-hidden"><span className="block h-full rounded-full bg-tuklas-primary" style={{ width: `${currentLesson.progressPercentage}%` }} /></span>
                {currentLesson.progressPercentage}%
              </p>
            </>
          ) : <p className="mt-1.5 text-sm text-slate-600">No open lesson right now.</p>}
        </div>
        <StatTile className="bg-white!" label="Lessons Finished" value={`${finished} of ${learningPathNodes.length}`}>On the Learning Path</StatTile>
        <StatTile className="bg-white!" label="Strong Skills" value={`${strong} of ${masteries.length}`}>Proficient or Mastered</StatTile>
        <StatTile className="bg-white! max-sm:col-span-2" label="AI Tutor" value={tutorUse?.studentMessages ?? 0} testId="student-tutor-use">message{tutorUse?.studentMessages === 1 ? "" : "s"} in {tutorUse?.conversations ?? 0} conversation{tutorUse?.conversations === 1 ? "" : "s"}{tutorUse?.flaggedConversations ? `, ${tutorUse.flaggedConversations} asked for your help` : ""}</StatTile>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4 xl:space-y-5 min-w-0">
          <Panel icon={<Award />} title="Skill Mastery">
            {masteries.length === 0 ? <p className={empty}>No skill has been checked yet. Levels appear after the learner answers questions.</p> : (
              <div className={tableWrap}>
                <table className="w-full min-w-[600px]">
                  <thead><tr><th className={th}>Skill</th><th className={th}>Level</th><th className={th}>Accuracy</th><th className={th}>Answers</th><th className={th}>Consistency</th></tr></thead>
                  <tbody>
                    {masteries.map((m) => (
                      <tr key={m.skillId} className={tr}>
                        <td className={`${td} font-medium leading-snug min-w-[200px]`}>{m.skillTitle}</td>
                        <td className={td}><MasteryBadge level={m.status} size="sm" /></td>
                        <td className={`${td} font-bold`}>{m.accuracy}%</td>
                        <td className={td}>{m.attemptCount}</td>
                        <td className={td}>{m.consistencyScore}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel icon={<Target />} title="Recent Practice">
            {recentPractice.length === 0 ? <p className={empty}>No practice set has been started yet.</p> : (
              <div className={tableWrap}>
                <table className="w-full min-w-[480px]">
                  <thead><tr><th className={th}>Practice Set</th><th className={th}>Score</th><th className={th}>Status</th></tr></thead>
                  <tbody>
                    {recentPractice.map((p) => {
                      const done = p.status === "COMPLETED";
                      return (
                        <tr key={p.id} className={tr}>
                          <td className={`${td} font-medium leading-snug`}>{p.title}</td>
                          <td className={`${td} whitespace-nowrap`}>{p.score.replace("/", " of ")}{done ? <b className="ml-2">{p.accuracy}%</b> : <span className="text-slate-600"> so far</span>}</td>
                          <td className={td}><span className={`${pill} ${done ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#E8ECF4] text-slate-700"}`}>{done ? "Completed" : "Not finished"}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-4 xl:space-y-5 min-w-0">
          <Panel icon={<Compass />} title="Suggested Next Step">
            {adaptiveRecommendations.length === 0 ? <p className={empty}>There is no recommendation for this learner yet.</p> : (
              <ul className="space-y-2.5">
                {adaptiveRecommendations.slice(0, 2).map((rec) => (
                  <li key={rec.id} className="rounded-xl border border-[#C9D9F9] bg-[#F8FAFF] px-4 py-3">
                    <p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{rec.skillTitle || skillName(rec.skillId) || rec.lessonTitle || "Current skill"}</p>
                    <span className={`${pill} mt-1.5 bg-[#DDE9FE] text-[#1E40AF]`}>{decisionName(rec.decisionType)}</span>
                    <p className="mt-1.5 text-sm text-slate-700 leading-snug">{plainReason(rec.reason)}</p>
                    <p className="mt-1.5 text-sm text-tuklas-topbar leading-snug"><b className="font-semibold">Activity:</b> {activityTitle(rec)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel icon={<TriangleAlert />} title="Mistake Patterns">
            {mistakePatterns.length === 0 ? <p className={empty}>No repeated mistake has been found.</p> : (
              <ul className="space-y-2.5">
                {mistakePatterns.map((m) => (
                  <li key={m.category} className="rounded-xl border border-[#F3D48B] bg-[#FFFBF0] px-4 py-3">
                    <div className="flex items-start justify-between gap-3"><p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{mistakeName(m.category)}</p><span className={`${pill} bg-[#FEF3C7] text-[#92400E]`}>{m.count} time{m.count === 1 ? "" : "s"}</span></div>
                    {m.suggestedRemediation && <p className="mt-1 text-sm text-slate-700 leading-snug">{m.suggestedRemediation}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel testId="student-assessments" icon={<ClipboardCheck />} title="Assessments">
            {(assessmentResults ?? []).length === 0 ? <p className={empty}>No assessment has been finished yet.</p> : (
              <ul className="divide-y divide-[#E8EEFB]">
                {assessmentResults.map((a) => (
                  <li key={a.assessmentId} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-tuklas-topbar leading-snug">{a.title}</p>
                      <p className="mt-0.5 text-sm text-slate-600">{assessmentTypeLabel(a.type)} • {new Date(a.submittedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}</p>
                    </div>
                    <p className="text-right shrink-0"><span className="block text-lg font-bold text-tuklas-topbar leading-snug">{a.scorePercent}%</span><span className={`text-[13px] font-medium ${a.isPassed ? "text-[#15803D]" : "text-[#92400E]"}`}>{a.isPassed ? "Passed" : "Below pass mark"}</span></p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
