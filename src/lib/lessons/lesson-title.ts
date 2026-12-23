/** "Week 2, Day 4: Review and Check" → "Review and Check". For small tiles that already show the lesson number. */
export function shortLessonTitle(title: string): string {
  const short = title.replace(/^\s*Week\s+\d+\s*,?\s*Days?\s+\d+(?:\s*(?:-|–|to|and|&)\s*\d+)?\s*[:–-]\s*/i, "").trim();
  return short || title;
}
