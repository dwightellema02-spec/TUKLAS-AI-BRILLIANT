/**
 * Phase 52 browser check: the teacher enters BOSY and EOSY Rapid Mathematics Assessment results on the class screen, sees the summary,
 * downloads the coded export; a learner on a phone then sees where they start (never their classification).
 *   node scripts/test-phase52-browser.mjs            (spawns its own in-memory dev server)
 *   BASE_URL=http://... ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/test-phase52-browser.mjs   (a server you started)
 */
import { chromium } from "playwright-core";
import { spawn } from "child_process";
import crypto from "crypto";
import fs from "fs";

const external = !!process.env.BASE_URL;
const port = 5800 + Math.floor(Math.random() * 90);
const base = process.env.BASE_URL || `http://127.0.0.1:${port}`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@tuklas.ai";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Tuklas2026!";
const exe = process.env.CHROMIUM_PATH || fs.readdirSync("/opt/pw-browsers").filter((d) => /^chromium-\d+$/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-linux/chrome`).find((p) => fs.existsSync(p));
let srv;
if (!external) srv = spawn("npx", ["tsx", "server.ts"], { env: { ...process.env, PORT: String(port), NODE_ENV: "development", AI_PROVIDER: "local", AUTH_SECRET: crypto.randomBytes(16).toString("hex") }, stdio: "ignore", detached: true });
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; console.log((ok ? "PASS " : "FAIL ") + msg); };
const finish = async (b) => { try { await b?.close(); } catch { /* */ } try { if (srv) process.kill(-srv.pid, "SIGTERM"); } catch { /* */ } console.log(failed ? `${failed} CHECK(S) FAILED` : "ALL BROWSER CHECKS PASSED"); process.exit(failed ? 1 : 0); };
for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 500)); try { if ((await fetch(base + "/api/health")).ok) break; } catch { /* */ } }
const j = async (m, p, t, b) => (await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: b ? JSON.stringify(b) : undefined })).json();
const run = crypto.randomBytes(3).toString("hex");
const admin = (await j("POST", "/api/auth/login", null, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD })).token;
await j("POST", "/api/admin/users", admin, { name: "Teach", email: `rt.${run}@example.edu`, password: "Sturdy-Pass1", role: "TEACHER", verifyMathematics: true });
const T = (await j("POST", "/api/auth/login", null, { email: `rt.${run}@example.edu`, password: "Sturdy-Pass1" })).token;
const ana = `Ana ${run}`, ben = `Ben ${run}`;
const S1 = (await j("POST", "/api/auth/register", null, { name: ana, email: `ra.${run}@example.edu`, password: "Sturdy-Pass1" })).token;
await j("POST", "/api/auth/register", null, { name: ben, email: `rb.${run}@example.edu`, password: "Sturdy-Pass1" });
const cls = (await j("POST", "/api/teacher/classes", T, { name: `RMA class ${run}`, gradeLevel: 7 })).data;
await j("POST", `/api/teacher/classes/${cls.id}/students`, T, { emails: [`ra.${run}@example.edu`, `rb.${run}@example.edu`] });
const firstCompetency = (await j("GET", `/api/teacher/classes/${cls.id}/rma`, T)).data.competencies[0];

const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
const errs = [];
const watch = (p, who) => { p.on("pageerror", (e) => { if (!/WebSocket/i.test(e.message)) errs.push(`${who}: ${e.message}`); }); p.on("console", (m) => { if (m.type() === "error" && !/WebSocket|favicon|Failed to load resource/i.test(m.text())) errs.push(`${who}: ${m.text().slice(0, 140)}`); }); };

// ---- teacher: BOSY
const tctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
await tctx.addCookies([{ name: "tuklas_session", value: T, url: base }]);
const tp = await tctx.newPage(); watch(tp, "teacher");
await tp.goto(`${base}/teacher/classes/${cls.id}`); await tp.waitForTimeout(2500);
const card = tp.getByTestId("rma-card");
check(await card.count() === 1 && /Rapid Mathematics Assessment/.test(await card.innerText()), "The class screen has the RMA results card");
check(/Ana/.test(await card.innerText()) && /Ben/.test(await card.innerText()), "Both learners are listed");
await tp.getByTestId("rma-enter").click();
await tp.getByLabel("Number of items in this RMA").fill("40");
await tp.getByLabel(`Score of ${ana}`).fill("12");
await tp.getByLabel(`Classification of ${ana}`).selectOption("Not Proficient");
await tp.getByLabel(`Notes for ${ana}`).fill("absent on day 1");
await tp.getByLabel(`Score of ${ben}`).fill("30");
await tp.getByLabel(`Classification of ${ben}`).selectOption("Proficient");
await tp.getByTestId("rma-topics-toggle").click();
await tp.getByLabel(`Mark ${firstCompetency.code} as weak`).check();
await tp.getByTestId("rma-save").click(); await tp.waitForTimeout(1500);
check(/Saved 2 results/.test(await tp.getByTestId("rma-notice").innerText()), "Saving shows 'Saved 2 results'");
const sumText = await tp.getByTestId("rma-summary-BOSY").innerText();
check(/Mean Score\s+21 \/ 40/.test(sumText) && /\(MPS\)\s+52\.5%/.test(sumText), `The summary shows mean 21 of 40 and MPS 52.5% (${sumText.replace(/\s+/g, " ").slice(0, 120)})`);
const lv = await tp.getByTestId("rma-levels").innerText();
check(/^\s*Not Proficient 1 \(50%\)/m.test(lv) && /^\s*Proficient 1 \(50%\)/m.test(lv), `The classification list shows 1 learner (50%) in each (${lv.replace(/\s+/g, " ")})`);
const records = await tp.getByTestId("rma-records").innerText();
check(new RegExp(`${ana}\\s+12 / 40\\s+Not Proficient`).test(records) && /BOSY Done/.test(records), "The learner records show the saved score, classification and status");
await tp.reload(); await tp.waitForTimeout(2500);
await tp.getByTestId("rma-enter").click();
check(await tp.getByLabel(`Score of ${ana}`).inputValue() === "12" && await tp.getByLabel(`Classification of ${ana}`).inputValue() === "Not Proficient", "After reloading, the saved values are still there");
check(/1 marked/.test(await tp.getByTestId("rma-topics-toggle").innerText()), "The weak competency is still marked");

// ---- teacher: EOSY with a classification outside the five
await tp.getByTestId("rma-period-EOSY").click(); await tp.waitForTimeout(400);
check(await tp.getByLabel(`Score of ${ana}`).inputValue() === "", "The EOSY tab starts empty");
await tp.getByLabel("Number of items in this RMA").fill("40");
await tp.getByLabel(`Score of ${ana}`).fill("24");
await tp.getByLabel(`Classification of ${ana}`).selectOption("__other");
await tp.getByLabel(`Classification of ${ana}, as written`).fill("Emerging");
await tp.getByTestId("rma-save").click(); await tp.waitForTimeout(1500);
check(/Emerging \(as recorded\)/.test(await tp.getByTestId("rma-levels").innerText()), "A classification typed as written is counted as recorded");
check(/BOSY to EOSY, same 1 learner: mean 12 → 24 \(\+12\)/.test(await tp.getByTestId("rma-change").innerText()), "The BOSY-to-EOSY line compares the same learner");

// ---- teacher: coded export
const [dl] = await Promise.all([tp.waitForEvent("download"), tp.getByTestId("rma-export").click()]);
const csv = fs.readFileSync(await dl.path(), "utf-8");
check(/\.csv$/.test(dl.suggestedFilename()) && csv.startsWith("learner_code,school_year,period"), `The export downloads as a CSV (${dl.suggestedFilename()})`);
check(!csv.includes(ana) && !csv.includes(ben) && !csv.includes("absent on day 1") && /S-[0-9a-f]{10},/.test(csv), "The export has codes, not names or notes");
await tp.setViewportSize({ width: 390, height: 800 }); await tp.waitForTimeout(500);
check(!(await tp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), "The class screen does not scroll sideways on a phone");

// ---- learner on a phone
const sctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
await sctx.addCookies([{ name: "tuklas_session", value: S1, url: base }]);
const sp = await sctx.newPage(); watch(sp, "student");
await sp.goto(`${base}/student`); await sp.waitForTimeout(3000);
const sc = sp.getByTestId("rma-starting-point");
check(await sc.count() === 1, "The learner's dashboard has a 'Where you start' card");
const st = await sc.innerText();
check(/RMA/.test(st) && /easier questions/.test(st), "It explains the starting point in plain words");
check(!/proficient|emerging/i.test(st) && !/\b24\b|\b12\b/.test(st), "It never shows the classification or the score");
check(st.includes(firstCompetency.code), "It lists the topic the teacher marked as weak");
const open = sc.getByRole("button", { name: /^Open:/ });
if (await open.count() > 0) {
  await open.first().click(); await sp.waitForTimeout(1500);
  check(/\/student\/lessons\//.test(sp.url()), "Its lesson button opens the lesson");
} else check(false, "The marked topic offers a lesson to open");
check(!(await sp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), "The learner's page does not scroll sideways on a phone");
check(errs.length === 0, `No page errors (${errs.join(" | ").slice(0, 250)})`);
await finish(browser);
