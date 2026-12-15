/**
 * Tuklas AI - Phase 52: Rapid Mathematics Assessment (RMA) results. Black-box over HTTP, same suite for both stores:
 *   in-memory:   AI_PROVIDER=local npx tsx scripts/test-phase52-rma.ts
 *   PostgreSQL:  DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx scripts/test-phase52-rma.ts
 */
import crypto from "crypto";
import { spawn, type ChildProcess } from "child_process";

const DB_MODE = /^postgres(ql)?:\/\//.test(process.env.DATABASE_URL ?? "");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@tuklas.ai";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Tuklas2026!";
const PASSWORD = "Sturdy-Pass1";
const run = crypto.randomBytes(3).toString("hex");
const email = (t: string) => `p52.${t}.${run}@example.edu`;
let passed = 0, failed = 0;
const assert = (c: boolean, m: string) => { if (c) { passed++; if (process.env.VERBOSE) console.log(`  ✅ ${m}`); } else { failed++; console.error(`  ❌ FAILED: ${m}`); } };
const section = (t: string) => console.log(`\n--- ${t} ---`);

async function main() {
  const port = 6400 + Math.floor(Math.random() * 90), base = `http://127.0.0.1:${port}`;
  let server: ChildProcess | undefined;
  const raw = async (m: string, p: string, t?: string, b?: unknown) =>
    fetch(base + p, { method: m, headers: { ...(b !== undefined ? { "Content-Type": "application/json" } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: b !== undefined ? JSON.stringify(b) : undefined });
  const api = async (m: string, p: string, t?: string, b?: unknown) => {
    const r = await raw(m, p, t, b);
    const text = await r.text(); let json: any = {}; try { json = JSON.parse(text); } catch { /* */ } return { status: r.status, json, text, headers: r.headers };
  };
  try {
    server = spawn("npx", ["tsx", "server.ts"], { env: { ...process.env, PORT: String(port), NODE_ENV: "development", AI_PROVIDER: "local", AUTH_SECRET: crypto.randomBytes(16).toString("hex") }, stdio: "ignore", detached: true });
    for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 500)); try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* */ } }
    console.log(`Server up (${DB_MODE ? "PostgreSQL" : "in-memory"} mode)`);
    const login = async (e: string, p: string) => (await api("POST", "/api/auth/login", undefined, { email: e, password: p })).json.token as string;

    section("0. Setup");
    const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    assert(!!admin, "Administrator signed in");
    for (const t of ["t1", "t2"]) await api("POST", "/api/admin/users", admin, { name: `Teacher ${t}`, email: email(t), password: PASSWORD, role: "TEACHER", verifyMathematics: true });
    const T1 = await login(email("t1"), PASSWORD), T2 = await login(email("t2"), PASSWORD);
    const reg = async (tag: string, name: string) => { const r = await api("POST", "/api/auth/register", undefined, { name, email: email(tag), password: PASSWORD }); return { token: r.json.token as string, id: r.json.user.id as string, name }; };
    const s1 = await reg("s1", `Ana Reyes ${run}`), s2 = await reg("s2", `Ben Cruz ${run}`), s3 = await reg("s3", `Carl Lim ${run}`);
    const cls = (await api("POST", "/api/teacher/classes", T1, { name: "P52 class", gradeLevel: 7 })).json.data;
    const add = await api("POST", `/api/teacher/classes/${cls.id}/students`, T1, { emails: [email("s1"), email("s2")] });
    assert(add.status === 200 && cls?.id, "A class with two learners (s3 is not in it)");
    const rmaUrl = `/api/teacher/classes/${cls.id}/rma`;
    const view = async (tok = T1) => (await api("GET", rmaUrl, tok)).json.data;
    const save = (body: unknown, tok = T1) => api("PUT", rmaUrl, tok, body);
    const row = (v: any, id: string) => v.students.find((s: any) => s.id === id);

    section("1. Who can see and change a class's RMA results");
    const v0 = await view();
    assert(v0.students.length === 2 && !!row(v0, s1.id) && !!row(v0, s2.id) && !row(v0, s3.id), "The teacher sees the two learners of the class only");
    assert(row(v0, s1.id).BOSY === null && row(v0, s1.id).EOSY === null, "No results yet");
    assert(v0.knownLevels.join("|") === "Not Proficient|Low Proficient|Nearly Proficient|Proficient|Highly Proficient", "The five RMA classifications are offered, lowest first");
    assert(Array.isArray(v0.competencies) && v0.competencies.length >= 2, `The grade's competencies are listed to mark weak ones (${v0.competencies.length})`);
    assert(v0.summary.BOSY.enrolled === 2 && v0.summary.BOSY.recorded === 0 && v0.summary.BOSY.mps === null, "An empty summary");
    assert(/^S-[0-9a-f]{10}$/.test(row(v0, s1.id).code), "Each learner has a code for the export");
    assert((await api("GET", rmaUrl, T2)).status === 403, "Another teacher cannot read them");
    assert((await api("GET", rmaUrl, s1.token)).status === 403, "A learner cannot read the class's results");
    assert((await api("GET", rmaUrl)).status === 401, "Signed-out: refused");
    assert((await api("GET", `/api/teacher/classes/nope-${run}/rma`, T1)).status === 404, "Unknown class: not found");
    assert((await save({ period: "BOSY", results: [{ studentId: s1.id, score: 5, totalItems: 40 }] }, T2)).status === 403, "Another teacher cannot write");
    assert((await save({ period: "BOSY", results: [{ studentId: s1.id, score: 5, totalItems: 40 }] }, s1.token)).status === 403, "A learner cannot write");
    assert((await api("GET", rmaUrl, admin)).status === 200, "An administrator can read them");

    section("2. Bad input is refused and nothing is half-saved");
    const bads: Array<[string, unknown, number]> = [
      ["no period", { results: [] }, 400],
      ["unknown period", { period: "MOSY", results: [] }, 400],
      ["nothing to save", { period: "BOSY" }, 400],
      ["score above the items", { period: "BOSY", results: [{ studentId: s1.id, score: 41, totalItems: 40 }] }, 400],
      ["negative score", { period: "BOSY", results: [{ studentId: s1.id, score: -1, totalItems: 40 }] }, 400],
      ["decimal score", { period: "BOSY", results: [{ studentId: s1.id, score: "7.5", totalItems: 40 }] }, 400],
      ["zero items", { period: "BOSY", results: [{ studentId: s1.id, score: 0, totalItems: 0 }] }, 400],
      ["too many items", { period: "BOSY", results: [{ studentId: s1.id, score: 1, totalItems: 500 }] }, 400],
      ["digits in the classification", { period: "BOSY", results: [{ studentId: s1.id, proficiencyLevel: "Level 3" }] }, 400],
      ["formula in the classification", { period: "BOSY", results: [{ studentId: s1.id, proficiencyLevel: "=HYPERLINK(1)" }] }, 400],
      ["learner not in the class", { period: "BOSY", results: [{ studentId: s3.id, score: 1, totalItems: 40 }] }, 404],
      ["same learner twice", { period: "BOSY", results: [{ studentId: s1.id, score: 1, totalItems: 40 }, { studentId: s1.id, score: 2, totalItems: 40 }] }, 400],
      ["results not a list", { period: "BOSY", results: "s1=12" }, 400],
      ["unknown competency", { period: "BOSY", focusCompetencyIds: [`cmp-nope-${run}`] }, 400],
      ["notes too long", { period: "BOSY", results: [{ studentId: s1.id, score: 1, totalItems: 40, notes: "x".repeat(301) }] }, 400],
    ];
    for (const [label, body, code] of bads) { const r = await save(body); assert(r.status === code, `${label}: refused (${r.status})`); }
    const mixedBad = await save({ period: "BOSY", results: [{ studentId: s1.id, score: 10, totalItems: 40 }, { studentId: s2.id, score: 99, totalItems: 40 }] });
    assert(mixedBad.status === 400 && row(await view(), s1.id).BOSY === null, "One bad row stops the whole save: the good row was not written either");

    section("3. Saving BOSY results and the class summary (frequency, percentage, mean, MPS)");
    const lastCompetency = v0.competencies[v0.competencies.length - 1];
    const r3 = await save({
      period: "BOSY",
      results: [
        { studentId: s1.id, score: 12, totalItems: 40, proficiencyLevel: "not   proficient", notes: "absent on day 1" },
        { studentId: s2.id, score: "30", totalItems: "40", proficiencyLevel: "Proficient" },
      ],
      focusCompetencyIds: [lastCompetency.id],
    });
    assert(r3.status === 200 && r3.json.saved === 2, `Two results saved (${r3.status})`);
    const v3 = r3.json.data;
    assert(row(v3, s1.id).BOSY.proficiencyLevel === "Not Proficient" && row(v3, s1.id).BOSY.percent === 30, "A known classification is stored in its usual spelling; 12/40 = 30%");
    assert(row(v3, s1.id).BOSY.notes === "absent on day 1" && row(v3, s2.id).BOSY.score === 30, "Notes and a typed number are kept");
    const b = v3.summary.BOSY;
    assert(b.recorded === 2 && b.meanScore === 21 && b.commonTotalItems === 40 && b.mps === 52.5, `Mean 21 and MPS 52.5 (${b.meanScore}, ${b.mps})`);
    const lvl = (s: any, l: string) => s.levels.find((x: any) => x.level === l);
    assert(lvl(b, "Not Proficient").count === 1 && lvl(b, "Not Proficient").percent === 50 && lvl(b, "Proficient").percent === 50, "Frequency and percentage per classification");
    assert(v3.focus.BOSY.length === 1 && v3.focus.BOSY[0] === lastCompetency.id, "The weak competency is kept for BOSY");
    const again = await save({ period: "BOSY", results: [{ studentId: s2.id, score: 30, totalItems: 40, proficiencyLevel: "Proficient" }] });
    assert(again.status === 200 && (again.json.data.students as any[]).filter((s) => s.BOSY).length === 2, "Saving the same learner again updates, never duplicates");

    section("4. The learner's starting point");
    const f1 = (await api("GET", "/api/student/rma-focus", s1.token)).json.data;
    assert(f1?.startDifficulty === "EASY" && f1.period === "BOSY" && /step by step/.test(f1.message), "s1 (Not Proficient) starts with easier questions");
    assert(!/NEEDS_SUPPORT|ON_TRACK|DEVELOPING|"tier"/.test(JSON.stringify(f1)), "No support tier reaches the learner either (it would hint at the classification)");
    assert(!/proficient/i.test(f1.message) && !/\b12\b|30%/.test(JSON.stringify(f1)), "The learner is never shown the classification or the score");
    assert(f1.topics.length === 1 && f1.topics[0].code === lastCompetency.code, "The class's weak competency is suggested as a starting topic");
    const f2 = (await api("GET", "/api/student/rma-focus", s2.token)).json.data;
    assert(f2?.startDifficulty === "MEDIUM" && /medium questions/.test(f2.message), "s2 (Proficient) starts at medium questions");
    assert((await api("GET", "/api/student/rma-focus", s3.token)).json.data === null, "A learner with no RMA record has no starting point");
    assert((await api("GET", "/api/student/rma-focus", T1)).status === 403, "Teachers do not use the learner's own endpoint");
    const dash = (await api("GET", "/api/student/dashboard", s1.token)).json.data;
    assert(dash?.rmaStartingPoint?.startDifficulty === "EASY" && dash.rmaStartingPoint.topics.length === 1, "The learner's dashboard carries the starting point");

    // the adaptive next step follows the RMA record while there is no practice yet
    const skills = ((await api("GET", "/api/skills", T1)).json.data as any[]) ?? [];
    const compOf = (s: any) => s.competencyId ?? s.competency?.id;
    const inFocus = skills.find((s) => compOf(s) === lastCompetency.id);
    const outFocus = skills.find((s) => compOf(s) && compOf(s) !== lastCompetency.id);
    const rec = async (tok: string, skillId: string) => (await api("POST", "/api/student/adaptive/recommendation/generate", tok, { skillId })).json.data;
    if (outFocus) {
      const a2 = await rec(s2.token, outFocus.id);
      assert(a2?.metadata?.ruleCode === "RULE_RMA_STARTING_POINT" && a2.targetDifficulty === "MEDIUM", `s2's first practice on another topic is at medium level (${a2?.metadata?.ruleCode} ${a2?.targetDifficulty})`);
      const a1 = await rec(s1.token, outFocus.id);
      assert(a1?.targetDifficulty === "EASY" && a1?.metadata?.ruleCode === "RULE_RMA_STARTING_POINT", "s1's first practice is easy");
      assert(!/proficient|NEEDS_SUPPORT|ON_TRACK|DEVELOPING/i.test(JSON.stringify(a1 ?? {})), "The recommendation the learner receives names no classification and no support tier");
      const a3 = await rec(s3.token, outFocus.id);
      assert(a3?.metadata?.ruleCode === "RULE_INSUFFICIENT_EVIDENCE", "Without an RMA record the usual first-practice rule applies");
    } else assert(false, "A skill outside the weak competency exists to test with");
    if (inFocus) {
      const a2f = await rec(s2.token, inFocus.id);
      assert(a2f?.targetDifficulty === "EASY" && /needs more work/.test(a2f?.reason ?? ""), "On a weak competency even an on-track learner starts easy");
    } else assert(false, "A skill of the weak competency exists to test with");

    section("5. EOSY results and the BOSY-to-EOSY comparison");
    const r5 = await save({ period: "EOSY", results: [
      { studentId: s1.id, score: 24, totalItems: 40, proficiencyLevel: "Nearly Proficient" },
      { studentId: s2.id, score: 36, totalItems: 40, proficiencyLevel: "Highly Proficient" },
    ] });
    const e5 = r5.json.data.summary;
    assert(r5.status === 200 && e5.EOSY.meanScore === 30 && e5.EOSY.mps === 75, `EOSY mean 30, MPS 75 (${e5.EOSY.meanScore}, ${e5.EOSY.mps})`);
    assert(e5.change.matched === 2 && e5.change.meanBosy === 21 && e5.change.meanEosy === 30 && e5.change.meanChange === 9 && e5.change.movedUp === 2, "Same learners compared: 21 to 30, both moved up");
    assert(e5.BOSY.meanScore === 21, "BOSY is reported separately and unchanged");
    const f1e = (await api("GET", "/api/student/rma-focus", s1.token)).json.data;
    assert(f1e?.period === "EOSY" && f1e.startDifficulty === "EASY" && /move up as you practise/.test(f1e.message), "The newer EOSY record (Nearly Proficient) now sets s1's starting point");
    assert(f1e.topics.length === 1, "With no EOSY weak competencies marked, the BOSY ones still apply");

    section("6. A classification outside the known five, and a score-only record");
    const r6 = await save({ period: "EOSY", results: [{ studentId: s1.id, score: 10, totalItems: 40, proficiencyLevel: "Emerging" }] });
    const em = r6.json.data.summary.EOSY.levels.find((x: any) => x.level === "Emerging");
    assert(r6.status === 200 && row(r6.json.data, s1.id).EOSY.proficiencyLevel === "Emerging" && em?.known === false && em.count === 1, "It is stored as written and counted on its own");
    const f1o = (await api("GET", "/api/student/rma-focus", s1.token)).json.data;
    assert(f1o?.startDifficulty === "EASY" && /step by step/.test(f1o.message), "The starting point then follows the score (25%)");

    section("7. Clearing a result");
    const r7 = await save({ period: "EOSY", results: [{ studentId: s1.id, clear: true }, { studentId: s2.id, score: "", proficiencyLevel: "", notes: "", totalItems: 40 }] });
    assert(r7.status === 200 && r7.json.cleared === 2, `Both EOSY results removed (${r7.json.cleared})`);
    assert(row(r7.json.data, s1.id).EOSY === null && row(r7.json.data, s2.id).EOSY === null && r7.json.data.summary.EOSY.recorded === 0, "An empty row (the number of items alone) counts as no result");
    assert(row(r7.json.data, s1.id).BOSY !== null, "BOSY is untouched");

    section("8. The coded export (RMA Data Recording Sheet)");
    const ex = await api("GET", `${rmaUrl}/export`, T1);
    const lines = ex.text.trim().split("\n");
    assert(ex.status === 200 && /text\/csv/.test(ex.headers.get("content-type") ?? "") && /attachment/.test(ex.headers.get("content-disposition") ?? ""), "A CSV file download");
    assert(lines[0] === "learner_code,school_year,period,score,total_items,percent,proficiency_classification", "Header row");
    assert(lines.length === 3 && lines.some((l) => l.startsWith(`${row(v0, s1.id).code},`) && l.includes(",BOSY,12,40,30,Not Proficient")), "One row per recorded result, with the learner's code");
    assert(!ex.text.includes(s1.name) && !ex.text.includes(email("s1")) && !ex.text.includes("absent on day 1"), "No names, emails or notes in the export");
    assert((await api("GET", `${rmaUrl}/export`, T2)).status === 403, "Another teacher cannot export");

    section("9. Leaving the class, archiving");
    await api("DELETE", `/api/teacher/classes/${cls.id}/students/${s2.id}`, T1);
    const v9 = await view();
    assert(!row(v9, s2.id) && v9.summary.BOSY.enrolled === 1 && v9.summary.BOSY.recorded === 1, "A learner who left drops out of the list and the summary");
    assert((await api("GET", "/api/student/rma-focus", s2.token)).json.data === null, "...and no longer gets a starting point from that class");
    await api("POST", `/api/teacher/classes/${cls.id}/students`, T1, { emails: [email("s2")] });
    assert(row(await view(), s2.id)?.BOSY?.score === 30, "Re-enrolled: the earlier record is back (it was kept)");
    await api("PATCH", `/api/teacher/classes/${cls.id}`, T1, { archived: true });
    assert((await save({ period: "BOSY", results: [{ studentId: s1.id, score: 1, totalItems: 40 }] })).status === 409, "An archived class's results cannot be changed");
    assert((await api("GET", "/api/student/rma-focus", s1.token)).json.data === null, "An archived class gives no starting point");
    await api("PATCH", `/api/teacher/classes/${cls.id}`, T1, { archived: false });
    assert((await api("GET", "/api/student/rma-focus", s1.token)).json.data?.startDifficulty === "EASY", "Restored: it applies again");

    if (DB_MODE) {
      section("10. The learner's own data export includes the RMA results");
      const mine = await api("GET", "/api/me/data-export", s1.token);
      const recs = mine.json.data?.rmaResults ?? mine.json.rmaResults ?? [];
      assert(mine.status === 200 && Array.isArray(recs) && recs.some((r: any) => r.period === "BOSY" && r.score === 12), "The RMA record is in the personal-data export");
    }
  } finally {
    if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* */ } }
  }
  console.log(`\nPHASE 52 RESULTS: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}
main().catch((e) => { console.error("crashed:", e); process.exit(1); });
