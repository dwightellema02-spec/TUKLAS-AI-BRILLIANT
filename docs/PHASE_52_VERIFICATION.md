# Phase 52 verification - Rapid Mathematics Assessment (RMA) results in the platform

Date: 2026-12-15. Goal (owner): make the platform match the thesis, which says that learners' BOSY and EOSY RMA results shape where
they start and that the platform gives Grade 7 learners practice matched to those results. Before this phase the platform had no
RMA data at all. Nothing was deployed or merged into `main`.

## What the platform now does
| | Before | After |
|---|---|---|
| RMA results in the platform | none | the class teacher records each learner's BOSY and EOSY score, number of items and proficiency classification, exactly as written on the school's record (never estimated or recomputed) |
| Weak competencies | none | the teacher marks the competencies the class's RMA results showed as weak (for example from the item analysis) |
| Class summary (SOP 2) | none | for BOSY and EOSY separately: frequency and percentage of learners per classification, arithmetic mean score, Mean Percentage Score (MPS = mean / items x 100); a descriptive BOSY-to-EOSY comparison of the same learners (no significance test) |
| RMA Data Recording Sheet | on paper only | coded CSV export: learner code (the same keyed code as the research exports), school year, period, score, items, percent, classification. No names, emails or notes |
| Where a learner starts | always easy questions until 3 answers | while a learner has fewer than 3 answers on a skill, the start follows their most recent RMA record: Not/Low Proficient and Nearly Proficient start easy, Proficient and Highly Proficient start at medium; a skill of a marked weak competency always starts easy. From the third answer the learner's own practice decides (unchanged Phase 9 rules) |
| Learner's dashboard | no RMA | a "Where you start" card with an encouraging note and the marked topics (with a button to the first lesson of each). It never shows the classification, the score or the internal support tier |

### The rule that is Tuklas's own (not DepEd's)
The official classification decides the starting level whenever it is one of the five known labels (Not Proficient, Low Proficient,
Nearly Proficient, Proficient, Highly Proficient). A label outside those five is still accepted as written and counted in the summary
under that label; the starting level then follows the score percentage, using Tuklas's own cut-offs (below 50% and 50-74%: easy;
75% and above: medium). These cut-offs are a design choice for the platform, not DepEd classification bands. They are in
`src/config/rma.ts` and can be changed.

## What changed
* Schema: enum `RmaPeriod` (BOSY, EOSY), tables `RmaResult` (one row per learner, class and period; unique key) and `RmaClassFocus`
  (weak competencies per class and period). Migration `20261215000000_rma_results`. Deleting a learner's account or a class deletes
  their rows; erasing a staff account only removes their id as the person who entered results.
* Server: `src/lib/rma/` (repository for PostgreSQL and the in-memory demo store, service with all checks, pure statistics),
  `src/config/rma.ts`. Routes: `GET /api/teacher/classes/:classId/rma`, `PUT /api/teacher/classes/:classId/rma`,
  `GET /api/teacher/classes/:classId/rma/export` (CSV), `GET /api/student/rma-focus`. Only the class's teacher or an administrator
  may read or change a class's results; only learners enrolled in the class can have results there; an archived class is read-only.
  A save is checked completely before anything is written (one bad row saves nothing). Saves and exports go to the audit log.
* Adaptive engine: `EvidenceCollector` adds the RMA starting point while practice evidence is thin; rule 1 uses it
  (`RULE_RMA_STARTING_POINT`); the explanation shown to the learner says only that the teacher chose the starting level from the
  RMA results. Saving new results ends the learners' current recommendation, so the new starting point applies on their next visit.
* Privacy: the learner's personal-data export includes their RMA results (database mode); the in-memory erase removes them.
* UI: the tab "RMA Phase 52 Results" on the teacher's class page (`src/components/teacher/classroom/Rma*.tsx`; it was one card, `RmaResultsCard`, before the new design of Phase 55); `RmaStartingPointCard` on the learner's dashboard.
* Docs: README roadmap, `docs/TEACHER_QUICKSTART.md` (how to record the results), `docs/adaptive-learning.md` (rule 1),
  `docs/DEFENSE_DAY_CHECKLIST.md` (enter sample values for the demo and say they are samples).

## Tests
* `npm run test:phase52` - unit checks (27: summary arithmetic, MPS, unknown labels, BOSY-EOSY comparison, the starting-point rule)
  and the HTTP suite in memory (72: access control, 15 kinds of bad input, all-or-nothing saves, summary numbers, learner starting
  point, adaptive next step, EOSY, unknown labels, clearing, coded export, leaving/archiving).
* `npm run test:phase52:pg` - a brand-new PostgreSQL database built by the migrations (checks that the migrations build exactly
  what `schema.prisma` describes), the HTTP suite (73, including the personal-data export), the browser check, and 13 checks on the
  stored rows (unique key, no score above its items, cascades on learner and class deletion).
* `npm run test:phase52:browser` - the teacher enters BOSY and EOSY results on the class page, sees the summary, downloads the coded
  export; a learner on a phone sees "Where you start" without any classification or score and opens the suggested lesson; no
  sideways scrolling on a phone; no page errors.

## Results (run 2026-12-15)
* `npm run lint` (tsc): pass. `npm run build`: pass.
* Phase 52: units 27/27; HTTP in memory 72/72; HTTP on PostgreSQL 73/73; browser checks pass in memory and on PostgreSQL;
  database checks 13/13.
* Older in-memory suites (31 scripts, phases 9-51): 30 passed. `test-phase13.ts` fails at its video-removal step with
  "Mathematics authorization required": it fails the same way on the unchanged code (commit `db5b6db`), because the Phase 51 rule
  refuses its unverified teacher. Not a Phase 52 failure; its setup needs a verified teacher.
* Older PostgreSQL suites: phases 25 (113 + 19), 26 (12), 29 (17), 36 (76 + 11), 39 (10), 42 migrations (17), 43 privacy (22),
  51 (9): all passed. Two notes: `test-phase25-prisma.ts` needs a database that already has the schema (it is not a fresh-database
  script), and the Phase 36 browser check needs `CHROMIUM_PATH` on machines whose Chromium folder is `chrome-linux64`; with those,
  both passed.
* Not run: `test:phase42:load`, the Docker simulation, a live Gemini run.

## Limits and what to say honestly
* The five classification labels come from published RMA materials; the official score bands were not verified, so the platform
  never derives a classification from a score. Teachers copy the classification from the record.
* The starting-point tiers and the 50%/75% cut-offs are Tuklas's design, not DepEd's.
* Weak competencies are marked per class (from the class's results), not per learner.
* The platform's lessons still cover Term 1 (Weeks 1-6) plus what teachers add; a marked competency without a published lesson
  is shown without a lesson button.
* The RMA results entered for a demonstration must be sample values, and must be said to be samples.
