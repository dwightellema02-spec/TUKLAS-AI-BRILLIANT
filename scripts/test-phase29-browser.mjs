/**
 * Phase 29 real-browser check of the teacher Research Analytics page (demo teacher, in-memory server).
 *   AI_PROVIDER=local PORT=3000 npx tsx server.ts &     # FRESH in-memory server
 *   node scripts/test-phase29-browser.mjs
 */
import { chromium } from "playwright-core";
import fs from "fs";

const base = process.env.BASE_URL || "http://localhost:3000";
const exe =
  process.env.CHROMIUM_PATH ||
  fs.readdirSync("/opt/pw-browsers").filter((d) => /^chromium-\d+$/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-linux/chrome`)[0];
const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; console.log((ok ? "PASS " : "FAIL ") + msg); };

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const login = await ctx.request.post(base + "/api/auth/login", { data: { email: "teacher@tuklas.ai", password: "Tuklas2026!" } });
check(login.ok(), "teacher signed in");
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => { if (!/WebSocket/i.test(e.message)) errors.push(e.message); });
const calls = [];
page.on("request", (r) => { if (r.url().includes("/api/teacher/research/")) calls.push(r.url()); });

await page.goto(base + "/teacher/research");
await page.getByText(/Research/i).first().waitFor({ timeout: 20000 });
await page.waitForTimeout(2500);
const text = await page.evaluate(() => document.body.innerText);
check(!/Section Mabini|cls_mabini|Primary Sample/.test(text), "no hard-coded demo class or student is shown");
const classes = page.getByTestId("research-class"), learners = page.getByTestId("research-learner");
const classOptions = await classes.locator("option").allInnerTexts();
check(classOptions[0] === "All my learners" && classOptions.some((o) => /Section Rizal/.test(o)), `the class list is the teacher's own classes: ${classOptions.join(" | ")}`);
const learnerOptions = await learners.locator("option").allInnerTexts();
check(learnerOptions.length > 1 && learnerOptions[0] === "Choose a learner...", `the learner list is the teacher's real learners (${learnerOptions.length - 1})`);
check(!(await page.getByText("+23.0 pts").count()), "the invented +23.0 point improvement is gone");
check(/No data|Not enough data|not evidence of cause/.test(text), "pre/post shows either 'No data' or a real comparison that says it is not evidence of cause");
check(!/Relative growth: \+/.test(text), "no hard-coded 'Relative growth' wording");
const rows = page.getByTestId("research-comparison").locator("tbody tr");
const colours = await rows.evaluateAll((all) => all.map((r) => ({ gain: r.cells[3].innerText, colour: getComputedStyle(r.cells[3]).color })));
const green = "rgb(21, 128, 61)";
check(colours.every((c) => (c.colour === green) === c.gain.startsWith("+")), `a skill that went down is not coloured as an improvement (${colours.map((c) => c.gain).join(", ")})`);
check(calls.every((u) => !/profile\//.test(u)), "no learner's measures are asked for before one is chosen");
if (process.env.SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/research.png`, fullPage: true });

// The files: codes in place of names, and the comparison file is about the two tests on the page
const names = learnerOptions.slice(1);
const save = async (title) => {
  const card = page.getByTestId("data-files").locator("li", { has: page.getByRole("heading", { name: title, exact: true }) });
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }), card.getByRole("button").click()]);
  return fs.readFileSync(await file.path(), "utf8");
};
for (const title of ["All Answers", "Learning Measures", "Pre-Test and Post-Test"]) {
  const csv = await save(title);
  check(csv.split("\n").length > 1 && !names.some((n) => csv.includes(n)), `the file "${title}" has data and no learner's name`);
}
const shown = await page.getByTestId("research-pre").inputValue();
check(shown && calls.some((u) => u.includes("comparison.csv") && u.includes(`preTestId=${shown}`)), "the comparison file is about the two tests that the page shows");
await page.getByRole("switch", { name: "Include learner names" }).click();
check(names.some((n) => n) && (await save("Learning Measures")).includes(names[0]), "only the switch puts names in a file");
await page.getByRole("switch", { name: "Include learner names" }).click();

// Choose a class, then a learner: the page asks for that scope
calls.length = 0;
await classes.selectOption({ index: 1 });
await page.waitForTimeout(1500);
check(["difficult-skills", "mistakes", "interventions", "time-series"].every((part) => calls.some((u) => u.includes(part) && /classroomId=/.test(u))), "choosing a class limits every part of the page to it");
await learners.selectOption({ index: 1 });
await page.waitForTimeout(1500);
check((await page.locator("[data-testid^='measure-']").count()) === 4, "choosing a learner shows the four measures");
check(errors.length === 0, "no uncaught page errors" + (errors.length ? " -> " + errors[0] : ""));
await browser.close();
console.log(failed === 0 ? "\nALL BROWSER CHECKS PASSED" : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
