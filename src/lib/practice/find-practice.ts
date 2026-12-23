import { authFetch } from "@/lib/auth/auth-context";
import type { AdaptiveRecommendationDTO } from "@/lib/adaptive/adaptive-types";

/**
 * Finds a published practice set to open: one for the given skill when there is one, then the lesson's own set, otherwise
 * the first published set.
 * Returns null when the school has none, so the caller can say so instead of opening a page that does not exist.
 * (Replaces hard-coded demo ids that only exist in sandbox data.)
 */
export async function findPracticeSetId(skillId?: string | null, lessonId?: string | null): Promise<string | null> {
  try {
    const pick = async (query: string) => {
      const res = await authFetch(`/api/practice-sets?status=PUBLISHED${query}`);
      if (!res.ok) return null;
      const list = ((await res.json()).data || []) as Array<{ id: string }>;
      return list[0]?.id ?? null;
    };
    return (skillId ? await pick(`&skillId=${encodeURIComponent(skillId)}`) : null)
      ?? (lessonId ? await pick(`&lessonId=${encodeURIComponent(lessonId)}`) : null)
      ?? (await pick(""));
  } catch {
    return null;
  }
}

/**
 * The practice set of an adaptive recommendation. When no set is linked to the skill, the engine puts the skill's own id in
 * `recommendedActivityId`; that is not a practice set, so the set of the skill's lesson is opened instead.
 */
export async function findRecommendedPracticeSetId(rec: AdaptiveRecommendationDTO): Promise<string | null> {
  if (rec.recommendedPracticeSetId) return rec.recommendedPracticeSetId;
  if (rec.recommendedActivityId && rec.recommendedActivityId !== rec.skillId) return rec.recommendedActivityId;
  return findPracticeSetId(rec.skillId, rec.lessonId);
}
