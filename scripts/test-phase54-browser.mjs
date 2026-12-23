/**
 * Phase 54 browser journey: the teacher's lesson editor, the learner view of a draft, and the questions of a practice set, on the real pages.
 *   node scripts/test-phase54-browser.mjs       (spawns its own in-memory dev server)   |   BASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... (an existing throwaway server)
 */
import { chromium } from "playwright-core";
import { spawn } from "child_process";
import crypto from "crypto";
import fs from "fs";

const external = !!process.env.BASE_URL;
const port = 5900 + Math.floor(Math.random() * 90);
const base = process.env.BASE_URL || `http://127.0.0.1:${port}`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@tuklas.ai", ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Tuklas2026!";
const exe = process.env.CHROMIUM_PATH || fs.readdirSync("/opt/pw-browsers").filter((d) => /^chromium-\d+$/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-linux/chrome`).find((p) => fs.existsSync(p));
let srv;
if (!external) srv = spawn("npx", ["tsx", "server.ts"], { env: { ...process.env, PORT: String(port), NODE_ENV: "development", AI_PROVIDER: "local", AUTH_SECRET: crypto.randomBytes(32).toString("hex"), DATABASE_URL: "" }, stdio: "ignore", detached: true });
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; console.log((ok ? "PASS " : "FAIL ") + msg); };
const finish = async (browser) => { try { await browser?.close(); } catch { /* */ } try { if (srv) process.kill(-srv.pid, "SIGTERM"); } catch { /* */ } console.log(failed === 0 ? "\nALL BROWSER CHECKS PASSED" : `\n${failed} BROWSER CHECK(S) FAILED`); process.exit(failed === 0 ? 0 : 1); };
for (let i = 0; i < 120; i++) { await new Promise((r) => setTimeout(r, 500)); try { if ((await fetch(base + "/api/health")).ok) break; } catch { /* waiting */ } }
const j = async (m, p, t, b) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
const run = crypto.randomBytes(3).toString("hex"), email = `t54.${run}@example.edu`, password = "Sturdy-Pass1";
const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
const errs = [];
try {
  const admin = (await j("POST", "/api/auth/login", null, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD })).token;
  await j("POST", "/api/admin/users", admin, { name: "Teacher Reyes", email, password, role: "TEACHER" });
  const { token: T, user } = await j("POST", "/api/auth/login", null, { email, password });
  await j("POST", `/api/admin/users/${user.id}/subject-authorization`, admin, { subjectCode: "MATH" });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addCookies([{ name: "tuklas_session", value: T, url: base }]);
  const page = await ctx.newPage(), main = page.locator("main");
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => { if (!/WebSocket/i.test(e.message)) errs.push(e.message); });
  const box = (label) => page.getByLabel(label, { exact: true });

  // --- a lesson with an example and a checkpoint
  await page.goto(base + "/teacher/lessons/new");
  await box("Lesson title").fill(`Discounts ${run}`);
  await page.getByTestId("skill-group").first().getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Create Lesson" }).click();
  await page.waitForURL(/\/teacher\/lessons\/.+\/edit$/);
  const id = page.url().split("/").slice(-2)[0];
  const add = async (open, kind) => { await page.getByRole("button", { name: open }).click(); await page.getByRole("button", { name: new RegExp("^" + kind) }).last().click(); };
  await add("Add First Section", "Example");
  await box("Problem").fill("A plant grows 5 cm above a floor that is 3 cm below the ground."); await box("Step 1").fill("-3 + 5 = 2"); await box("Answer").fill("2 cm");
  await add("Add Lesson Section", "Checkpoint");
  await box("Question").fill("What is ₱2,000 less 35%?"); await box("Choice A").fill("₱1,300"); await box("Choice B").fill("₱700");
  check(/Mark the correct/.test(await page.getByTestId("choice-problem").innerText()), "The editor says that no choice is marked as correct yet");
  await page.getByLabel("Choice A is correct").check();
  check((await page.getByTestId("choice-problem").count()) === 0 && await page.getByTestId("unsaved").isVisible(), "The checkpoint is ready, and the page says it is not saved yet");

  // --- the learner view of a draft: the changes are saved first, nothing is locked and no answer is stored
  const writes = []; page.on("request", (r) => { if (r.method() !== "GET" && /\/preview$/.test(page.url())) writes.push(`${r.method()} ${r.url()}`); });
  await page.getByRole("button", { name: "View as Learner" }).click();
  await page.waitForURL(/\/preview$/);
  await main.getByText("-3 + 5 = 2").waitFor();
  check(true, "The learner view shows a step that starts with a minus sign as it was written");
  await main.getByRole("button", { name: "Next Section" }).click();
  await main.getByText("₱700", { exact: true }).click(); await main.getByRole("button", { name: "Submit Answer" }).click(); await page.waitForTimeout(500);
  check(!/Correct!/.test(await main.innerText()), "A wrong answer is not accepted");
  const saved = (await j("GET", `/api/lessons/${id}`, T)).data, checkpoint = JSON.parse(saved.contentBlocks[1].metadata);
  check(JSON.stringify(checkpoint.options) === JSON.stringify(["₱1,300", "₱700"]) && checkpoint.correctAnswer === "₱1,300", `A choice with a comma is saved whole: ${JSON.stringify(checkpoint.options)}`);
  check(writes.length === 0, `Trying the questions sends nothing to the server ${writes.join(", ")}`);
  await page.goto(`${base}/teacher/lessons/lsn_02/preview`); await page.waitForTimeout(1200);
  if (!external) check(!/Lesson Locked/.test(await main.innerText()) && /Section 1 of/.test(await main.innerText()), "A later lesson of the course is not locked for a teacher");

  // --- a practice set is made with questions, and its questions can be changed later
  const title = `Discount practice ${run}`, find = async () => (await j("GET", "/api/practice-sets", T)).data.find((s) => s.title === title);
  await page.goto(base + "/teacher/practice-sets");
  await page.getByRole("button", { name: /New Practice Set/ }).first().click();
  const dialog = page.getByRole("dialog"), choices = dialog.getByTestId("question-picker").getByRole("checkbox");
  await box("Title").fill(title); await choices.nth(0).check(); await choices.nth(1).check();
  await dialog.getByRole("button", { name: "Create Practice Set" }).click(); await page.getByText(title).first().waitFor();
  check((await find())?.questions?.length === 2, "A new practice set has the 2 chosen questions");
  await page.getByRole("button", { name: `Questions in ${title}` }).click(); await dialog.getByTestId("question-picker").waitFor();
  await choices.first().click(); await page.waitForFunction(() => /^1 question\b/.test(document.querySelector("[data-testid=set-question-count]")?.textContent ?? ""));
  check((await find()).questions.length === 1, "Removing a tick takes the question out of the set");
  await dialog.getByLabel("Chosen only").uncheck(); await dialog.getByTestId("question-picker").getByRole("checkbox", { checked: false }).first().click(); await page.waitForFunction(() => /^2 questions/.test(document.querySelector("[data-testid=set-question-count]")?.textContent ?? ""));
  check((await find()).questions.length === 2, "A new tick puts a question in the set");
  check(errs.length === 0, `No unexpected browser errors (${errs.slice(0, 2).join(" | ")})`);
} catch (e) { failed++; console.log("FAIL crashed: " + (e?.message ?? e)); }
await finish(browser);
