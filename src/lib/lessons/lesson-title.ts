const WEEK_DAY = /^\s*(Week\s+\d+\s*,?\s*Days?\s+\d+(?:\s*(?:-|–|to|and|&)\s*\d+)?)\s*[:–-]\s*/i;

/** "Week 2, Day 4: Review and Check" → "Review and Check". For small tiles that already show the lesson number. */
export function shortLessonTitle(title: string): string {
  return title.replace(WEEK_DAY, "").trim() || title;
}

/** "Week 2, Day 4: Review and Check" → "Week 2, Day 4", or null when the title does not say. */
export const lessonDay = (title: string): string | null => title.match(WEEK_DAY)?.[1] ?? null;
