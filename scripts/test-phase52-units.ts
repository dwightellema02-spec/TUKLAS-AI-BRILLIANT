/**
 * Tuklas AI - Phase 52 unit checks (no server, no database): the RMA class summary arithmetic and the adaptive starting-point rule.
 *   npx tsx scripts/test-phase52-units.ts
 */
import { summarizePeriod, compareBosyEosy, tierFor, percentOf, knownLevel } from "../src/lib/rma/rma-stats.ts";
import { AdaptiveDecisionRules } from "../src/lib/adaptive/decision-rules.ts";
import type { AdaptiveEvidenceBundle } from "../src/lib/adaptive/adaptive-types.ts";

let passed = 0, failed = 0;
const assert = (c: boolean, m: string) => { if (c) { passed++; if (process.env.VERBOSE) console.log(`  ✅ ${m}`); } else { failed++; console.error(`  ❌ FAILED: ${m}`); } };
const section = (t: string) => console.log(`\n--- ${t} ---`);
const e = (score: number | null, totalItems: number | null, proficiencyLevel: string | null) => ({ score, totalItems, proficiencyLevel });

section("1. Known labels and percentages");
assert(knownLevel(" nearly   PROFICIENT ") === "Nearly Proficient", "A known label is recognised whatever its case and spacing");
assert(knownLevel("Emerging") === null, "Another label is not treated as a known one");
assert(percentOf(e(12, 40, null)) === 30, "12 of 40 is 30%");
assert(percentOf(e(12, null, null)) === null && percentOf(e(null, 40, null)) === null, "No percentage without both the score and the items");

section("2. Starting tier: the official classification decides, the score only when there is no known classification");
assert(tierFor(e(39, 40, "Not Proficient"))?.tier === "NEEDS_SUPPORT", "The classification wins over a high score");
assert(tierFor(e(1, 40, "Highly Proficient"))?.tier === "ON_TRACK", "...and over a low score");
assert(tierFor(e(null, null, "Nearly Proficient"))?.tier === "DEVELOPING", "A classification alone is enough");
assert(JSON.stringify(tierFor(e(10, 40, "Emerging"))) === JSON.stringify({ tier: "NEEDS_SUPPORT", basis: "SCORE" }), "An unknown label falls back to the score (25%)");
assert(tierFor(e(20, 40, null))?.tier === "DEVELOPING" && tierFor(e(30, 40, null))?.tier === "ON_TRACK", "Score cut-offs: 50% developing, 75% on track");
assert(tierFor(e(null, null, "Emerging")) === null && tierFor(e(null, null, null)) === null, "Nothing usable gives no starting tier");

section("3. Class summary: frequency, percentage, mean, MPS (the study's formulas)");
const s = summarizePeriod([e(12, 40, "Not Proficient"), e(30, 40, "Proficient"), e(21, 40, "Nearly Proficient"), e(null, null, "Proficient")], 6);
assert(s.enrolled === 6 && s.recorded === 4 && s.notRecorded === 2 && s.withScore === 3, "Counts: 6 enrolled, 4 recorded, 2 missing, 3 with a score");
assert(s.meanScore === 21, `Mean score (12+30+21)/3 = 21 (${s.meanScore})`);
assert(s.commonTotalItems === 40 && s.mps === 52.5, `MPS = 21/40 x 100 = 52.5 (${s.mps})`);
const lv = (l: string) => s.levels.find((x) => x.level === l)!;
assert(s.withClassification === 4 && lv("Proficient").count === 2 && lv("Proficient").percent === 50 && lv("Not Proficient").percent === 25 && lv("Low Proficient").count === 0, "Frequency and percentage per classification (of the 4 classified)");
assert(s.levels.slice(0, 5).map((x) => x.level).join("|") === "Not Proficient|Low Proficient|Nearly Proficient|Proficient|Highly Proficient", "Known classifications listed lowest first, including those with no learner");
const mixed = summarizePeriod([e(10, 20, null), e(30, 40, null)], 2);
assert(mixed.commonTotalItems === null && mixed.mps === null && mixed.meanPercent === 62.5, "Different numbers of items: no MPS, and the average of the learners' own percentages instead (50% and 75%)");
const other = summarizePeriod([e(5, 40, "Emerging"), e(6, 40, "emerging "), e(7, 40, "Proficient")], 3);
const em = other.levels.find((x) => x.level === "Emerging" || x.level === "emerging");
assert(!!em && em.known === false && other.levels.length === 6, "A label outside the known five is still counted, after the known ones");
const empty = summarizePeriod([], 0);
assert(empty.meanScore === null && empty.mps === null && empty.levels.every((x) => x.percent === 0), "An empty class gives no mean and no division by zero");

section("4. BOSY to EOSY (same learners only, descriptive)");
const c = compareBosyEosy([
  { bosy: e(12, 40, "Not Proficient"), eosy: e(24, 40, "Nearly Proficient") },
  { bosy: e(30, 40, "Proficient"), eosy: e(36, 40, "Highly Proficient") },
  { bosy: e(20, 40, "Low Proficient"), eosy: null },
  { bosy: null, eosy: e(10, 40, "Low Proficient") },
]);
assert(c.matched === 2 && c.meanBosy === 21 && c.meanEosy === 30 && c.meanChange === 9 && c.sameTotalItems, "Only learners with both scores are compared: 21 to 30, +9");
assert(c.classifiedBoth === 2 && c.movedUp === 2 && c.stayed === 0 && c.movedDown === 0, "Both compared learners moved up a classification");

section("5. Adaptive starting point (Phase 9 rule 1 with Phase 52 evidence)");
const bundle = (attempts: number, accuracy: number, rma?: AdaptiveEvidenceBundle["rma"]): AdaptiveEvidenceBundle => ({
  studentId: "s", skillId: "k", lessonId: null,
  practice: { totalAttempts: attempts, correctAnswers: Math.round(attempts * accuracy), incorrectAnswers: attempts - Math.round(attempts * accuracy), accuracy, retryCount: 0, hintUsageCount: 0, recentTrend: "STABLE", difficultyCounts: { EASY: { total: attempts, correct: Math.round(attempts * accuracy) }, MEDIUM: { total: 0, correct: 0 }, HARD: { total: 0, correct: 0 } } },
  skill: { skillId: "k", skillTitle: "Skill", prerequisites: [] },
  mistake: { hasAnalysis: false, repeatedSignErrors: false, conceptualGap: false, prerequisiteGap: false, calculationErrorOnly: false },
  learningPath: { isLessonCompleted: false, completedLessonsCount: 0, totalLessonsInUnit: 3 },
  ...(rma ? { rma } : {}),
  collectedAt: new Date(),
});
const rma = (tier: "NEEDS_SUPPORT" | "DEVELOPING" | "ON_TRACK", start: "EASY" | "MEDIUM", skillInFocus = false) => ({ period: "BOSY" as const, tier, basis: "CLASSIFICATION" as const, startDifficulty: start, skillInFocus });
const none = AdaptiveDecisionRules.evaluate(bundle(0, 0));
assert(none.ruleCode === "RULE_INSUFFICIENT_EVIDENCE" && none.targetDifficulty === "EASY", "Without an RMA record nothing changes: first practice is easy");
const onTrack = AdaptiveDecisionRules.evaluate(bundle(0, 0, rma("ON_TRACK", "MEDIUM")));
assert(onTrack.ruleCode === "RULE_RMA_STARTING_POINT" && onTrack.targetDifficulty === "MEDIUM" && onTrack.decisionType === "INSUFFICIENT_EVIDENCE", "An on-track RMA record starts at medium questions");
assert(!/proficient/i.test(onTrack.ruleDescription), "The reason never names a classification");
const focus = AdaptiveDecisionRules.evaluate(bundle(1, 1, rma("ON_TRACK", "MEDIUM", true)));
assert(focus.ruleCode === "RULE_RMA_STARTING_POINT" && focus.targetDifficulty === "EASY" && /needs more work/.test(focus.ruleDescription), "A topic the class's RMA marked as weak starts easy, even for an on-track learner");
const needs = AdaptiveDecisionRules.evaluate(bundle(2, 0.5, rma("NEEDS_SUPPORT", "EASY")));
assert(needs.targetDifficulty === "EASY" && needs.ruleCode === "RULE_RMA_STARTING_POINT", "A learner who needs support starts easy");
const practiced = AdaptiveDecisionRules.evaluate(bundle(6, 0.95, rma("NEEDS_SUPPORT", "EASY")));
assert(practiced.ruleCode === "RULE_PRACTICE_HARDER", "Once there is enough practice, the learner's own results take over (RMA ignored)");
const noTier = AdaptiveDecisionRules.evaluate(bundle(0, 0, { period: "EOSY", tier: null, basis: null, startDifficulty: null, skillInFocus: false }));
assert(noTier.ruleCode === "RULE_INSUFFICIENT_EVIDENCE", "An RMA record with nothing usable changes nothing");

console.log(`\nPHASE 52 UNIT RESULTS: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
