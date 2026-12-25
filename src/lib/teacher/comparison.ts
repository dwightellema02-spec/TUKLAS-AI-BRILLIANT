import { useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";
import type { PrePostComparisonResult } from "@/lib/research/research-types";
import type { TeacherAssessment } from "@/lib/teacher/use-assessments";

/** The title without the words "pre-test" and "post-test", so that two tests of the same set can be recognised. */
const setName = (title: string) => title.toLowerCase().replace(/\b(pre|post)[\s–-]*test\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const newestFirst = (a: TeacherAssessment, b: TeacherAssessment) => b.createdAt.localeCompare(a.createdAt);

/**
 * The pre-test and post-test of a class that belong together: the same title apart from "pre" and "post", or the only two there are.
 * When it is not sure, both stay empty and the teacher chooses, because comparing two unrelated tests would mislead.
 * Without a class (null) it looks at the tests given to any class.
 */
export function findPair(list: TeacherAssessment[], classId: string | null): { pre: string; post: string } {
  const isGiven = (ids: string[] = []) => (classId === null ? ids.length > 0 : ids.includes(classId));
  const given = (type: string) => list.filter((a) => a.type === type && a.status !== "DRAFT" && isGiven(a.assignedClassIds)).sort(newestFirst);
  const pres = given("PRE_TEST"), posts = given("POST_TEST");
  for (const post of posts) {
    const pre = pres.find((p) => setName(p.title) === setName(post.title));
    if (pre) return { pre: pre.id, post: post.id };
  }
  return pres.length === 1 && posts.length === 1 ? { pre: pres[0].id, post: posts[0].id } : { pre: "", post: "" };
}

/** Which two tests to compare, for whom (null = all of the teacher's learners), as part of an address. */
export const comparisonQuery = (classId: string | null, pre: string, post: string) =>
  new URLSearchParams({ preTestId: pre, postTestId: post, ...(classId ? { classroomId: classId } : {}) }).toString();

/** Pre-test against post-test for one class, or for all of the teacher's learners (null). The numbers come from the server and from graded results only. */
export function useComparison(classId: string | null, pre: string, post: string, version = 0) {
  const [state, setState] = useState<{ data: PrePostComparisonResult | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: false });
  useEffect(() => {
    if (classId === "" || !pre || !post) { setState({ data: null, error: null, loading: false }); return; }
    let alive = true;
    setState({ data: null, error: null, loading: true });
    authFetch(`/api/teacher/research/comparison?${comparisonQuery(classId, pre, post)}`)
      .then(async (res) => { const json = await res.json().catch(() => ({})); if (!res.ok) throw new Error(json.error || "Could not compare"); return json.data; })
      .then((data) => { if (alive) setState({ data, error: null, loading: false }); })
      .catch((err) => { if (alive) setState({ data: null, error: err instanceof Error ? err.message : "Could not compare", loading: false }); });
    return () => { alive = false; };
  }, [classId, pre, post, version]);
  return state;
}

/** Score ranges of the bar chart, highest first. `from` is the lowest score in the range. */
export const SCORE_RANGES = [
  { label: "90–100%", from: 90, color: "#16A34A", light: "#BFE8CD" },
  { label: "75–89%", from: 75, color: "#0D9488", light: "#B5E0DC" },
  { label: "50–74%", from: 50, color: "#EAB308", light: "#F9E7AE" },
  { label: "25–49%", from: 25, color: "#F97316", light: "#FDD6B8" },
  { label: "0–24%", from: 0, color: "#EF4444", light: "#FAC9C9" },
];

/** How many scores fall in each range. */
export const countByRange = (scores: number[]) => SCORE_RANGES.map((r, i) => scores.filter((s) => s >= r.from && (i === 0 || s < SCORE_RANGES[i - 1].from)).length);
