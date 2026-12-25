/**
 * Phase 52: pure calculations on RMA records (no database). Used by the service, the class summary and the tests.
 *
 * The class summary follows the study's plan for the RMA results: frequency and percentage of learners per proficiency classification,
 * the arithmetic mean of the scores, and the Mean Percentage Score (MPS = mean / total items x 100), each for BOSY and EOSY separately.
 * Everything is descriptive: nothing here tests for significance.
 */
import { KNOWN_RMA_LEVELS, RMA_CONFIG, type KnownRmaLevel, type RmaSupportTier } from "../../config/rma";

export interface RmaScoreEntry {
  score: number | null;
  totalItems: number | null;
  proficiencyLevel: string | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The known label this text means (case and spacing ignored), or null when it is not one of the known labels. */
export function knownLevel(text: string | null | undefined): KnownRmaLevel | null {
  if (!text) return null;
  const key = text.replace(/\s+/g, " ").trim().toLowerCase();
  return (KNOWN_RMA_LEVELS as readonly string[]).find((l) => l.toLowerCase() === key) as KnownRmaLevel | undefined ?? null;
}

/** Score as a percentage of the items, when both are known. */
export function percentOf(e: RmaScoreEntry): number | null {
  if (e.score === null || e.totalItems === null || !(e.totalItems > 0)) return null;
  return round2((e.score / e.totalItems) * 100);
}

/**
 * How much support to start a learner with. The official classification decides when it is a known label; otherwise the score
 * percentage does (Tuklas's own cut-offs, see config/rma.ts); otherwise there is no RMA-based starting point.
 */
export function tierFor(e: RmaScoreEntry): { tier: RmaSupportTier; basis: "CLASSIFICATION" | "SCORE" } | null {
  const level = knownLevel(e.proficiencyLevel);
  if (level) return { tier: RMA_CONFIG.levelTier[level], basis: "CLASSIFICATION" };
  const p = percentOf(e);
  if (p === null) return null;
  if (p < RMA_CONFIG.needsSupportBelowPercent) return { tier: "NEEDS_SUPPORT", basis: "SCORE" };
  if (p >= RMA_CONFIG.onTrackFromPercent) return { tier: "ON_TRACK", basis: "SCORE" };
  return { tier: "DEVELOPING", basis: "SCORE" };
}

export interface LevelCount {
  level: string;
  count: number;
  /** percentage of the learners who have a recorded classification */
  percent: number;
  known: boolean;
}

export interface RmaPeriodSummary {
  /** learners in the class */
  enrolled: number;
  /** learners with a record for this period */
  recorded: number;
  notRecorded: number;
  /** learners whose record has a score */
  withScore: number;
  meanScore: number | null;
  /** the number of items when every scored record has the same number; null when they differ or are missing */
  commonTotalItems: number | null;
  /** Mean Percentage Score = mean score / total items x 100 (only when the number of items is the same for everyone) */
  mps: number | null;
  /** average of the learners' own percentages (useful when the number of items differs) */
  meanPercent: number | null;
  withClassification: number;
  levels: LevelCount[];
}

export function summarizePeriod(entries: RmaScoreEntry[], enrolled: number): RmaPeriodSummary {
  const scored = entries.filter((e) => e.score !== null) as Array<RmaScoreEntry & { score: number }>;
  const meanScore = scored.length ? round2(scored.reduce((s, e) => s + e.score, 0) / scored.length) : null;
  const totals = new Set(scored.map((e) => e.totalItems));
  const commonTotalItems = scored.length > 0 && totals.size === 1 && scored[0].totalItems !== null && scored[0].totalItems > 0 ? scored[0].totalItems : null;
  const mps = meanScore !== null && commonTotalItems ? round2((meanScore / commonTotalItems) * 100) : null;
  const percents = entries.map(percentOf).filter((p): p is number => p !== null);
  const meanPercent = percents.length ? round2(percents.reduce((s, p) => s + p, 0) / percents.length) : null;

  const classified = entries.filter((e) => e.proficiencyLevel && e.proficiencyLevel.trim());
  // grouped without regard to case or spacing; a label outside the known five keeps the spelling it was first entered with
  const counts = new Map<string, { label: string; count: number }>();
  for (const e of classified) {
    const label = knownLevel(e.proficiencyLevel) ?? e.proficiencyLevel!.replace(/\s+/g, " ").trim();
    const key = label.toLowerCase();
    const cur = counts.get(key);
    if (cur) cur.count++;
    else counts.set(key, { label, count: 1 });
  }
  const pct = (n: number) => (classified.length ? round2((n / classified.length) * 100) : 0);
  const countOf = (l: string) => counts.get(l.toLowerCase())?.count ?? 0;
  const levels: LevelCount[] = [
    ...KNOWN_RMA_LEVELS.map((l) => ({ level: l as string, count: countOf(l), percent: pct(countOf(l)), known: true })),
    ...[...counts.values()]
      .filter((c) => !knownLevel(c.label))
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((c) => ({ level: c.label, count: c.count, percent: pct(c.count), known: false })),
  ];

  return {
    enrolled,
    recorded: entries.length,
    notRecorded: Math.max(0, enrolled - entries.length),
    withScore: scored.length,
    meanScore,
    commonTotalItems,
    mps,
    meanPercent,
    withClassification: classified.length,
    levels,
  };
}

export interface RmaChangeSummary {
  /** learners with a score in both BOSY and EOSY */
  matched: number;
  meanBosy: number | null;
  meanEosy: number | null;
  meanChange: number | null;
  /** true when every matched record used the same number of items, so the scores can be compared directly */
  sameTotalItems: boolean;
  /** learners with a known classification in both periods */
  classifiedBoth: number;
  movedUp: number;
  stayed: number;
  movedDown: number;
}

/** BOSY to EOSY, for the same learners only. Descriptive: no significance test. */
export function compareBosyEosy(pairs: Array<{ bosy: RmaScoreEntry | null; eosy: RmaScoreEntry | null }>): RmaChangeSummary {
  const both = pairs.filter((p) => p.bosy?.score != null && p.eosy?.score != null) as Array<{ bosy: RmaScoreEntry & { score: number }; eosy: RmaScoreEntry & { score: number } }>;
  const mean = (xs: number[]) => (xs.length ? round2(xs.reduce((s, x) => s + x, 0) / xs.length) : null);
  const meanBosy = mean(both.map((p) => p.bosy.score));
  const meanEosy = mean(both.map((p) => p.eosy.score));
  const totals = new Set(both.flatMap((p) => [p.bosy.totalItems, p.eosy.totalItems]));
  const rank = (e: RmaScoreEntry | null) => {
    const k = knownLevel(e?.proficiencyLevel);
    return k ? KNOWN_RMA_LEVELS.indexOf(k) : -1;
  };
  let movedUp = 0, stayed = 0, movedDown = 0, classifiedBoth = 0;
  for (const p of pairs) {
    const a = rank(p.bosy), b = rank(p.eosy);
    if (a < 0 || b < 0) continue;
    classifiedBoth++;
    if (b > a) movedUp++;
    else if (b < a) movedDown++;
    else stayed++;
  }
  return {
    matched: both.length,
    meanBosy,
    meanEosy,
    meanChange: meanBosy !== null && meanEosy !== null ? round2(meanEosy - meanBosy) : null,
    sameTotalItems: both.length > 0 && totals.size === 1 && !totals.has(null),
    classifiedBoth,
    movedUp,
    stayed,
    movedDown,
  };
}
