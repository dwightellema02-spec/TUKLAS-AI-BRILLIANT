# Phase 55 - The new design of every screen

Goal (owner): make the app look like the "System Overview & Screen Guide" (9 mockups) and the UI starter kit, and keep the way Tuklas
works. No server route, database table, sign-in rule or learning rule was changed. The owner agreed to merge this into `main` on
December 25, 2026.

## Two things that work differently in Practice (the owner agreed to keep them)
Both are drawn in Figure 4 of the guide.
* **"Need a Hint?"** shows up to 3 hints on the page. Before, the button opened the tutor chat. The hints come from the same tutor.
* **After a wrong answer** the page also names the mistake, for example "Sign Confusion". The feedback itself is the same as before.

## What changed
| Screen | Mockup | Main files |
|---|---|---|
| Home and sign-in, footer, error screen | Figure 1 | `src/app/page.tsx`, `src/components/home/`, `src/components/auth/AuthModal.tsx` |
| Learner menu, top bar and dashboard (computer and phone) | Figure 2, phone mockup | `src/components/shared/LearnerShell.tsx`, `src/app/student/page.tsx`, `src/components/dashboard/` |
| Lesson with the AI tutor beside it | Figure 3 | `src/app/student/lessons/[id]/page.tsx`, `src/components/lesson/`, `src/components/ai/` |
| Practice and Mistake Analyzer | Figure 4 | `src/app/student/practice/`, `src/components/practice/` |
| Skill Mastery Levels | Figure 5 | `src/app/student/mastery/`, `src/components/mastery/` |
| Learner assessments | Figure 6 | `src/app/student/assessments/`, `src/components/assessment/` |
| Teacher menu, classes and RMA results | Figure 7 | `src/components/shared/StaffShell.tsx`, `src/app/teacher/classes/`, `src/components/teacher/classroom/` |
| Assessments Management | Figure 8 | `src/app/teacher/assessments/`, `src/components/teacher/assessments/` |
| AI Settings | Figure 9 | `src/app/teacher/ai-settings/page.tsx` |
| Learning Path, My Classes, My Account, Administrator, teacher dashboard, students, lessons, practice sets, question bank, curriculum, Research Analytics | none; drawn in the same style | `src/app/` |

Colours, fonts and shadows are in `src/app/globals.css`. The rules for new screens are in `docs/design/DESIGN_SYSTEM.md`. Shared parts are in
`src/components/ui/` (Panel, Tabs, Dialog, Switch, StatTile) and `src/components/shared/shell/`.

## Where a screen differs from its mockup, and why
* **Rapid, not Regional.** The guide says "Regional Mathematics Assessment"; DepEd's RMA is the *Rapid* Mathematics Assessment.
* **A learner never sees an RMA score or level.** Figure 6 shows one, but the guide itself forbids it.
* **The Mistake Analyzer does not state the answer.** Figure 4 does; the app must only guide.
* **Real limits and question types.** Mastery levels and question types are the ones the app uses, not the ones drawn.
* **No unproven claims.** "Statistically significant gain", "RA 10173 compliant", "fully anonymized" and "Guaranteed" are not written as facts.
* **Score ranges in place of proficiency levels** in the pre-test and post-test chart, because no cut-offs for those levels were verified.
* **Locked switches in AI Settings.** Taglish support, voice mode, tone and "never give final answers" are always on. They are shown, but cannot be changed.

## In the mockups, but not built (each one needs work on the server)
Password reset by email, sign-in with a username or learner ID, Terms of Service, tests that open on a set date, teacher messages to learners,
attendance and lesson schedules, weak competencies per learner, a choice of tutor tone, and an audit log of AI settings.

## Problems found and fixed on the way
* The home page listed topics that the course does not have. It now reads the units from the course.
* A page that broke turned the whole app white. It now shows a message, and the menu stays.
* "Analyze Learning Pattern" always failed with the real course.
* "Start Practice" could open a missing or unrelated set.
* A teacher who opened a draft as a learner saw "Lesson Locked". There is now a preview page.
* A practice set could not be filled with questions. Answer choices with a comma were split in two.
* The pre-test and post-test comparison could compare two unrelated tests.
* A learner's test result showed "General skills" in place of the skill names.

## Known gaps, left as they are because they are not part of the layout
* In three worked examples of the tutor (percent change, discount rate, commission rate) the division is rounded to one decimal, so
  "45 / 300 = 0.2" is followed by "15%" (`src/lib/ai/conversation/coaching.ts`).
* The research file always says 0 for the time of an answer and NONE for the kind of mistake. No question can be marked as an
  application question, so the "Application" measure stays empty.
* The status of a practice set cannot be changed after it is made.
* AI settings are lost when the server restarts, and they apply to all teachers. "Open Student Questions", the engine and the model are saved,
  but nothing uses them. The page says so.
* Files that nothing uses any more: `src/components/ui/Badge.tsx`, `Card.tsx`, `Container.tsx`, `src/components/shared/Logo.tsx`,
  `src/components/mastery/SkillMasteryCard.tsx`.

## How it was checked
* 23 browser tests (358 checks) pass: 19 on the demo data, one on the production build (31), one on the Vercel version (48), and two on a
  PostgreSQL database with the real course (38 and 41).
* 29 test suites without a browser pass (`npm run test:phase22` to `test:phase52`, and `scripts/test-phase53-mistake-names.ts`).
  `scripts/test-phase13.ts` was already failing before this phase, because it uses a teacher who is not verified.
* Every page of every role was opened at 1920, 1660, 1600, 1536, 1440, 1366, 1280 and 390 pixels wide. Nothing scrolls sideways, and no page shows raw codes or errors.
* The nine screens were compared side by side with the mockups.
* Two tests are new: `test-phase53-mistake-names.ts` (names of the mistake types) and `test-phase54-browser.mjs` (a teacher writes a lesson and fills
  a practice set). Older tests that click buttons were changed where a button moved or got a new name. What they check stayed the same.

Not checked: a real phone, real learners, the live AI model, and YouTube videos (blocked where the tests ran).
