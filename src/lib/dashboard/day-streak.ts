/** Days in a row with at least one activity, ending today (or yesterday, because today is not over yet). */
export function dayStreak(dates: Array<string | Date | null | undefined>, now: Date = new Date()): number {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const days = new Set(dates.filter((d): d is string | Date => !!d).map((d) => new Date(d)).filter((d) => !Number.isNaN(d.getTime())).map(key));
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (days.has(key(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

/** "Today, 10:24 AM", "Yesterday, 9:50 AM" or "Dec 16, 2026". */
export function whenText(iso: string | Date, now: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const daysAgo = Math.round((startOf(now) - startOf(d)) / 86400000);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (daysAgo === 0) return `Today, ${time}`;
  if (daysAgo === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Whole days from today to a date: 0 is today, 1 is tomorrow, below 0 is past. */
export function daysUntil(iso: string | Date, now: Date = new Date()): number {
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  return Math.round((startOf(new Date(iso)) - startOf(now)) / 86400000);
}

/** "Due today", "Due in 2 days", "Due Oct 22" or "Was due Oct 10". Empty when there is no due date. */
export function dueText(iso?: string | null, now: Date = new Date()): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const days = daysUntil(d, now);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (days < 0) return `Was due ${date}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return days <= 7 ? `Due in ${days} days` : `Due ${date}`;
}
