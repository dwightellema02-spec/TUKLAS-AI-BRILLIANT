import { useEffect, useState } from "react";
import { getData } from "@/lib/api/get-data";
import type { TeacherAssessment } from "@/lib/teacher/use-assessments";
import type { DifficultSkillEvidence, InterventionObservationItem, MistakeAggregateItem, StudentResearchProfile, TimeSeriesDataPoint } from "@/lib/research/research-types";

/** What the answers show. A part that could not be read is null. */
export interface ResearchView {
  skills: DifficultSkillEvidence[] | null;
  mistakes: MistakeAggregateItem[] | null;
  chats: InterventionObservationItem[] | null;
  days: TimeSeriesDataPoint[] | null;
}

const scope = (classId: string) => (classId ? `classroomId=${encodeURIComponent(classId)}` : "");

/** What the answers of one class show, or of all the teacher's learners ("" for no class). `version` reads it again. */
export function useResearchView(classId: string, version: number) {
  const [state, setState] = useState<{ view: ResearchView | null; loading: boolean }>({ view: null, loading: true });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    Promise.all([
      getData<DifficultSkillEvidence[]>(`/api/teacher/research/difficult-skills?grade=7&${scope(classId)}`),
      getData<MistakeAggregateItem[]>(`/api/teacher/research/mistakes?${scope(classId)}`),
      getData<InterventionObservationItem[]>(`/api/teacher/research/interventions?${scope(classId)}`),
      getData<TimeSeriesDataPoint[]>(`/api/teacher/research/time-series?${scope(classId)}`),
    ]).then(([skills, mistakes, chats, days]) => { if (alive) setState({ view: { skills, mistakes, chats, days }, loading: false }); });
    return () => { alive = false; };
  }, [classId, version]);
  return state;
}

export interface ResearchLearner { id: string; name: string }

/** The teacher's classes and tests, and the learners of the chosen class (all of them when no class is chosen). Null while they load. */
export function useResearchLists(classId: string, version: number) {
  const [classes, setClasses] = useState<Array<{ id: string; name: string }> | null>(null);
  const [tests, setTests] = useState<TeacherAssessment[] | null>(null);
  const [people, setPeople] = useState<{ classId: string; learners: ResearchLearner[]; total: number } | null>(null);
  useEffect(() => {
    let alive = true;
    getData<Array<{ id: string; name: string }>>("/api/teacher/classes").then((list) => { if (alive) setClasses(list ?? []); });
    getData<TeacherAssessment[]>("/api/teacher/assessments").then((list) => { if (alive) setTests(list ?? []); });
    return () => { alive = false; };
  }, [version]);
  useEffect(() => {
    let alive = true;
    getData<{ students?: ResearchLearner[]; total?: number }>(classId ? `/api/teacher/classes/${classId}` : "/api/teacher/students?limit=100").then((data) => {
      if (!alive) return;
      const learners = data?.students ?? [];
      setPeople({ classId, learners, total: classId ? learners.length : data?.total ?? learners.length });
    });
    return () => { alive = false; };
  }, [classId, version]);
  const mine = people && people.classId === classId ? people : null;
  return { classes, tests, learners: mine?.learners ?? null, total: mine?.total ?? null };
}

/** The four measures of one learner. Undefined while they load, null when they could not be read. */
export function useLearnerMeasures(learnerId: string, version: number) {
  const [state, setState] = useState<{ id: string; profile: StudentResearchProfile | null } | null>(null);
  useEffect(() => {
    if (!learnerId) return;
    let alive = true;
    getData<StudentResearchProfile>(`/api/teacher/research/profile/${learnerId}`).then((profile) => { if (alive) setState({ id: learnerId, profile }); });
    return () => { alive = false; };
  }, [learnerId, version]);
  return state && state.id === learnerId ? state.profile : undefined;
}
