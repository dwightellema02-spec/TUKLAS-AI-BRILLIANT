import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, CheckCircle2, Lock, Medal, PencilLine } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { PageBar, PageBarTitle } from "@/components/shared/shell/PageBar";
import { Panel } from "@/components/ui/Panel";
import { PageState } from "@/components/ui/PageState";
import { MasteryBadge } from "@/components/mastery/MasteryBadge";
import { MasteryBar, MasteryDonut, countLevels } from "@/components/mastery/MasteryCharts";
import { MASTERY_CONFIG as RULE } from "@/config/mastery-learning";
import { MASTERY_ORDER, MASTERY_STYLE, overallMastery } from "@/lib/mastery/mastery-style";
import { focusSkill, groupSkills, SkillGroup, SkillRow } from "@/lib/mastery/skill-groups";
import type { MasteryLevel, SkillMasteryDTO } from "@/lib/mastery/mastery-types";
import { findPracticeSetId } from "@/lib/practice/find-practice";
import { getData } from "@/lib/api/get-data";
import { termText } from "@/lib/curriculum/skill-label";

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The short form of the real rules (src/lib/mastery/mastery-rules.ts), shown as pills. */
const RULE_PILL: Record<MasteryLevel, string> = {
  MASTERED: `≥${pct(RULE.masteredAccuracyThreshold)}, ${RULE.minimumAttemptsForMastered}+ answers`,
  PROFICIENT: `≥${pct(RULE.proficientAccuracyThreshold)}, ${RULE.minimumAttemptsForProficient}+ answers`,
  DEVELOPING: `≥${pct(RULE.developingAccuracyThreshold)}, ${RULE.minimumAttemptsForDeveloping}+ answers`,
  LEARNING: `<${pct(RULE.developingAccuracyThreshold)} or under ${RULE.minimumAttemptsForDeveloping} answers`,
  NOT_STARTED: "0 answers",
};

const RULE_TEXT: Record<MasteryLevel, string> = {
  MASTERED: `${pct(RULE.masteredAccuracyThreshold)} or higher in at least ${RULE.minimumAttemptsForMastered} answers, in ${RULE.minimumQuestionTypeDiversityForMastered} or more question types, with steady results and no repeated mistake.`,
  PROFICIENT: `${pct(RULE.proficientAccuracyThreshold)} or higher in at least ${RULE.minimumAttemptsForProficient} answers, with steady results.`,
  DEVELOPING: `${pct(RULE.developingAccuracyThreshold)} or higher in at least ${RULE.minimumAttemptsForDeveloping} answers.`,
  LEARNING: `Below ${pct(RULE.developingAccuracyThreshold)}, or fewer than ${RULE.minimumAttemptsForDeveloping} answers so far.`,
  NOT_STARTED: "No answers yet.",
};

interface Loaded { groups: SkillGroup[]; course: string }

export default function StudentMasteryPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useAuth();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));

  const load = async () => {
    setFailed(false);
    setData(null);
    const [mastery, path, curriculum] = await Promise.all([
      getData<SkillMasteryDTO[]>("/api/student/mastery"),
      getData<any>("/api/student/learning-path"),
      getData<any[]>("/api/curriculum"),
    ]);
    if (!mastery || !path) return setFailed(true);
    const c = path.curriculum ?? {};
    setData({ groups: groupSkills(curriculum, path.learningPath ?? [], mastery), course: `${c.grade ?? "Grade 7"} ${c.subject ?? "Mathematics"} • DepEd MATATAG ${termText(c.term)}`.trim() });
  };
  useEffect(() => { if (user) load(); }, [user]);

  const rows = useMemo(() => (data?.groups ?? []).flatMap((g) => g.skills), [data]);
  const bar = (
    <PageBar>
      <PageBarTitle over={data?.course ?? "Grade 7 Mathematics"} title="Skill Mastery Levels" heading />
    </PageBar>
  );
  if (!data) return <>{bar}<PageState loading={!failed} title={failed ? "Your skills could not be loaded" : "Loading your skills…"} onRetry={load} /></>;

  const counts = countLevels(rows.map((r) => r.level));
  const total = rows.length;
  const strong = counts.MASTERED + counts.PROFICIENT;
  const answers = rows.reduce((n, r) => n + r.answers, 0);
  const practiced = rows.filter((r) => r.answers > 0);
  const average = practiced.length ? Math.round(practiced.reduce((n, r) => n + r.accuracy, 0) / practiced.length) : null;
  const mastered = rows.filter((r) => r.level === "MASTERED");
  const masteredAnswers = mastered.reduce((n, r) => n + r.answers, 0);
  const masteredAccuracy = masteredAnswers ? Math.round(mastered.reduce((n, r) => n + r.accuracy * r.answers, 0) / masteredAnswers) : null;

  const practice = async (skill: SkillRow | null) => {
    const id = await findPracticeSetId(skill?.id, skill?.lessonId);
    if (id) go(`/student/practice/${id}`);
    else window.alert("Your teacher has not published a practice set yet.");
  };

  return (
    <div className="px-4 lg:px-6 xl:px-7 py-4 lg:py-6">
      {bar}
      <div className="max-w-[1480px] mx-auto space-y-5">
        <Panel>
          <h2 className="text-xl lg:text-[26px] font-bold text-tuklas-topbar leading-tight">My Mastery Levels</h2>
          <p className="mt-1.5 text-sm lg:text-[15px] text-slate-600">Your progress in the skills of your Grade 7 lessons. Your levels are updated as you answer checkpoints and practice questions.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3 md:divide-x divide-[#DCE3F3]">
            <Kpi icon={<CheckCircle2 className="text-emerald-600" />} title={`${strong} / ${total} Skills Proficient or Mastered`} note={`${total ? Math.round((strong / total) * 100) : 0}% of the skills in your lessons`} />
            <Kpi icon={<Medal className="text-amber-500" />} title={`Overall Status: ${MASTERY_STYLE[overallMastery(rows.map((r) => r.level))].label}`} note={average === null ? "Answer a checkpoint or a practice question to begin" : `${average}% average accuracy in the skills you practiced`} className="md:pl-6" />
            <Kpi icon={<PencilLine className="text-tuklas-primary" />} title={`Practice Answers: ${answers}`} note={masteredAccuracy === null ? "No mastered skills yet" : `${masteredAccuracy}% accuracy on mastered skills`} className="md:pl-6" />
          </div>
          <div className="mt-5"><MasteryBar counts={counts} /></div>
          <ul className="mt-3 hidden sm:flex flex-wrap gap-2" aria-label="What each level needs">
            {MASTERY_ORDER.map((l) => (
              <li key={l} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium ${MASTERY_STYLE[l].pill}`}>
                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MASTERY_STYLE[l].color }} />
                {MASTERY_STYLE[l].label} ({RULE_PILL[l]})
              </li>
            ))}
          </ul>
        </Panel>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2.05fr)_minmax(0,1fr)] items-start">
          <div className="space-y-5 min-w-0">
            {data.groups.length === 0 && <Panel><p className="text-sm text-slate-600 py-6 text-center">No lessons are published yet, so there are no skills to show.</p></Panel>}
            {data.groups.map((g, i) => <CompetencyCard key={g.id} group={g} number={g.id === "other" ? null : i + 1} onOpen={go} onPractice={practice} />)}
          </div>
          <div className="space-y-5 min-w-0">
            <Panel title="Mastery Level Distribution"><MasteryDonut counts={counts} /></Panel>
            <Coach name={user?.name ?? ""} rows={rows} mastered={counts.MASTERED} onOpenLesson={(id) => go(`/student/lessons/${id}`)} onPractice={practice} />
            <Panel title="Mastery Rules">
              <p className="text-sm text-slate-600 leading-relaxed">Fixed rules decide your level from your own answers. The AI does not decide it.</p>
              <dl className="mt-3 space-y-2.5">
                {MASTERY_ORDER.map((l) => (
                  <div key={l} className="flex gap-2.5 text-sm">
                    <span aria-hidden="true" className="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: MASTERY_STYLE[l].color }} />
                    <div className="min-w-0"><dt className="inline font-semibold text-tuklas-topbar">{MASTERY_STYLE[l].label}: </dt><dd className="inline text-slate-600">{RULE_TEXT[l]}</dd></div>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon, title, note, className = "" }: { icon: React.ReactNode; title: string; note: string; className?: string }) {
  return (
    <div className={`flex items-start gap-3 min-w-0 ${className}`}>
      <span aria-hidden="true" className="shrink-0 [&>svg]:w-8 [&>svg]:h-8">{icon}</span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-tuklas-topbar leading-snug">{title}</p>
        <p className="text-sm text-slate-500 leading-snug mt-0.5">{note}</p>
      </div>
    </div>
  );
}

function CompetencyCard({ group, number, onOpen, onPractice }: { group: SkillGroup; number: number | null; onOpen: (path: string) => void; onPractice: (skill: SkillRow) => void }) {
  const mastered = group.skills.filter((s) => s.level === "MASTERED").length;
  return (
    <details open className="group/comp bg-white rounded-2xl border border-[#D9E2F5] shadow-card overflow-hidden">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer bg-[#F7F9FF] hover:bg-[#EFF4FF] px-4 sm:px-6 py-3.5 flex items-center gap-3 border-b border-transparent group-open/comp:border-[#E3EAF9]">
        <span className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <h3 className="flex-1 min-w-0 text-[15px] sm:text-base font-bold text-tuklas-topbar leading-snug" title={group.code}>{number ? `Competency ${number}: ` : ""}{group.title}</h3>
          <span className="text-xs sm:text-sm text-slate-500 shrink-0 whitespace-nowrap">{group.skills.length} {group.skills.length === 1 ? "Skill" : "Skills"} • {mastered}/{group.skills.length} Mastered</span>
        </span>
        <ChevronDown aria-hidden="true" className="w-5 h-5 text-slate-500 shrink-0 transition-transform group-open/comp:rotate-180" />
      </summary>
      <ul className="divide-y divide-[#EFF3FC]">
        {group.skills.map((s) => (
          <li key={s.id} className="px-4 sm:px-6 py-2.5 grid items-center gap-x-4 gap-y-1.5 grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_122px_160px_88px] 2xl:grid-cols-[minmax(0,1fr)_128px_224px_92px]">
            <button type="button" onClick={() => onOpen(`/student/mastery/${s.id}`)} className="text-left text-[15px] font-medium text-tuklas-topbar hover:text-tuklas-primary hover:underline leading-snug" title="See the details of this skill">{s.title}</button>
            <span className="justify-self-end md:justify-self-start"><MasteryBadge level={s.level} /></span>
            <span className="text-sm text-slate-600">{statusLine(s)}</span>
            <span className="justify-self-end"><SkillAction skill={s} onOpen={onOpen} onPractice={onPractice} /></span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function statusLine(s: SkillRow) {
  const lesson = s.lessonState === "IN_PROGRESS" && s.lessonNumber ? `Lesson ${s.lessonNumber} • ` : "";
  if (s.answers > 0) return `${lesson}${s.answers} ${s.answers === 1 ? "Answer" : "Answers"} • ${s.accuracy}% Acc`;
  if (s.lessonState === "LOCKED") return <span className="inline-flex items-center gap-1.5" title={s.lockReason ?? undefined}><Lock aria-hidden="true" className="w-4 h-4" />Locked</span>;
  return `${lesson}No answers yet`;
}

/** What to do with the skill: go on with its lesson, learn it, practice it, or look back at a mastered one. */
function SkillAction({ skill, onOpen, onPractice }: { skill: SkillRow; onOpen: (path: string) => void; onPractice: (skill: SkillRow) => void }) {
  const cls = "h-9 min-w-[74px] px-3 rounded-lg border border-[#B9CBF3] bg-white text-sm font-semibold text-tuklas-primary hover:bg-blue-50 whitespace-nowrap";
  const button = (label: string, run: () => void) => <button type="button" onClick={run} aria-label={`${label}: ${skill.title}`} className={cls}>{label}</button>;
  const lesson = () => onOpen(`/student/lessons/${skill.lessonId}`);
  if (skill.level === "MASTERED") return button("Review", () => onOpen(`/student/mastery/${skill.id}`));
  if (skill.lessonState === "IN_PROGRESS") return button("Continue", lesson);
  if (skill.level === "PROFICIENT" || skill.level === "DEVELOPING") return button("Practice", () => onPractice(skill));
  if (skill.lessonId && skill.lessonState !== "LOCKED") return button("Learn", lesson);
  if (skill.answers > 0) return button("Practice", () => onPractice(skill));
  return <Lock aria-hidden="true" className="w-5 h-5 text-slate-400 mx-6" />;
}

/** A short nudge from the robot. It is written from the learner's own levels, not by the AI. */
function Coach({ name, rows, mastered, onOpenLesson, onPractice }: { name: string; rows: SkillRow[]; mastered: number; onOpenLesson: (id: string) => void; onPractice: (skill: SkillRow | null) => void }) {
  const focus = focusSkill(rows);
  const next: Partial<Record<MasteryLevel, MasteryLevel>> = { LEARNING: "DEVELOPING", DEVELOPING: "PROFICIENT", PROFICIENT: "MASTERED" };
  const to = focus ? next[focus.level] : undefined;
  const soFar = mastered > 0 ? `You have mastered ${mastered} ${mastered === 1 ? "skill" : "skills"} so far.` : rows.some((r) => r.answers > 0) ? "You have made a good start." : "Every skill starts here.";
  return (
    <Panel icon={<img src="/images/tuklas-ai-robot.png" alt="" className="w-7 h-7 object-contain" />} title="Tuklas AI Mastery Coach">
      <div className="flex items-center gap-4">
        <img src="/images/tuklas-ai-robot.png" alt="" aria-hidden="true" className="w-[92px] h-auto object-contain shrink-0" />
        <p className="flex-1 rounded-xl bg-[#EEF2FC] px-4 py-3 text-sm text-tuklas-topbar leading-relaxed">
          Hi {name.split(" ")[0] || "there"}! {soFar}{" "}
          {focus && to ? <>Let’s raise “{focus.title}” from {MASTERY_STYLE[focus.level].label} to {MASTERY_STYLE[to].label}. Ready for a practice set?</> : focus ? <>Let’s begin with “{focus.title}”.</> : <>Keep your skills sharp with one more practice set.</>}
        </p>
      </div>
      <button
        type="button"
        onClick={() => (focus && !to && focus.lessonId ? onOpenLesson(focus.lessonId) : onPractice(focus))}
        className="mt-4 w-full h-12 rounded-lg bg-tuklas-primary hover:bg-tuklas-primary-hover text-white text-base font-semibold"
      >
        {focus && !to ? "Start This Lesson" : "Take Mastery Challenge"} <span aria-hidden="true">→</span>
      </button>
    </Panel>
  );
}
