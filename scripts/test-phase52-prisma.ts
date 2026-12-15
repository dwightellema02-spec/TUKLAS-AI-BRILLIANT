/**
 * Tuklas AI - Phase 52 on PostgreSQL. Brand-new database built by the MIGRATIONS (so the new migration is what is tested), curriculum-only
 * seed (real Term 1 course), admin bootstrap, then the RMA suite against it, and a look at the rows.
 * Needs DATABASE_URL pointing at a PostgreSQL server where CREATE DATABASE is allowed.
 */
import crypto from "crypto";
import { spawnSync } from "child_process";
import { PrismaClient } from "@prisma/client";

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  if (!/^postgres(ql)?:\/\//.test(url)) { console.log("SKIPPED: DATABASE_URL is not a PostgreSQL URL. Nothing was verified by this script."); return; }
  let passed = 0, failed = 0;
  const assert = (c: boolean, m: string) => { if (c) { passed++; console.log(`  ✅ ${m}`); } else { failed++; console.error(`  ❌ FAILED: ${m}`); } };
  const run = crypto.randomBytes(3).toString("hex");
  const dbName = `tuklas_p52_${run}`;
  const u = new URL(url); const adminUrl = new URL(url); adminUrl.pathname = "/postgres"; u.pathname = `/${dbName}`;
  const freshUrl = u.toString();
  const root = new PrismaClient({ datasources: { db: { url: adminUrl.toString() } } });
  await root.$executeRawUnsafe(`CREATE DATABASE "${dbName}"`); await root.$disconnect();
  const env = { ...process.env, DATABASE_URL: freshUrl, NODE_ENV: "production" } as NodeJS.ProcessEnv;
  const sh = (cmd: string, args: string[], extra: Record<string, string> = {}) => spawnSync(cmd, args, { env: { ...env, ...extra }, encoding: "utf-8", maxBuffer: 20 * 1024 * 1024 });
  const db = new PrismaClient({ datasources: { db: { url: freshUrl } } });
  try {
    console.log("--- A. Bootstrap through the migrations ---");
    const mig = sh("npx", ["tsx", "scripts/db-migrate.ts"]);
    assert(mig.status === 0, `db-migrate applied every migration, including the RMA tables (exit ${mig.status})`);
    if (mig.status !== 0) console.error((mig.stdout + mig.stderr).slice(-800));
    const drift = sh("npx", ["prisma", "migrate", "diff", "--from-url", freshUrl, "--to-schema-datamodel", "prisma/schema.prisma", "--exit-code"]);
    assert(drift.status === 0, `What the migrations build is exactly what schema.prisma describes (diff exit ${drift.status})`);
    if (drift.status !== 0) console.error(drift.stdout.slice(-800));
    assert(sh("npx", ["tsx", "prisma/seed.ts"], { SEED_CURRICULUM_ONLY: "true" }).status === 0, "Curriculum-only seed");
    const adminEmail = `p52.admin.${run}@example.edu`, adminPassword = `Boot-strap-${run}9`;
    assert(sh("npx", ["tsx", "scripts/create-admin.ts"], { ADMIN_EMAIL: adminEmail, ADMIN_NAME: "P52 Admin", ADMIN_PASSWORD: adminPassword }).status === 0, "Admin bootstrapped");

    console.log("\n--- B. The RMA suite on PostgreSQL ---");
    const env2 = { ADMIN_EMAIL: adminEmail, ADMIN_PASSWORD: adminPassword, NODE_ENV: "development", AI_PROVIDER: "local" };
    const suite = sh("npx", ["tsx", "scripts/test-phase52-rma.ts"], env2);
    process.stdout.write(suite.stdout.split("\n").filter((l) => /❌|RESULTS|crashed|Server up/.test(l)).join("\n") + "\n");
    if (suite.status !== 0) console.error(suite.stderr.slice(-800));
    assert(suite.status === 0, "RMA suite passes on PostgreSQL");
    if (process.env.P52_BROWSER !== "0") {
      const br = sh("node", ["scripts/test-phase52-browser.mjs"], env2);
      process.stdout.write((br.stdout || "").split("\n").filter((l) => /^FAIL|ALL BROWSER|CHECK\(S\)/.test(l)).join("\n") + "\n");
      if (br.status !== 0) console.error((br.stderr || "").slice(-600));
      assert(br.status === 0, "Teacher RMA screen / learner starting-point browser check passes on PostgreSQL");
    }

    console.log("\n--- C. What is in the database ---");
    const rows = await db.rmaResult.findMany();
    assert(rows.length > 0, `RMA results were stored (${rows.length})`);
    assert(rows.every((r) => r.recordedById && (r.score === null || r.totalItems === null || r.score <= r.totalItems)), "Each row names who entered it, and no score is above its number of items");
    const dup = await db.$queryRawUnsafe<Array<{ n: bigint }>>('SELECT count(*)::bigint AS n FROM (SELECT 1 FROM "RmaResult" GROUP BY "classroomId","studentId","period" HAVING count(*) > 1) d');
    assert(Number(dup[0].n) === 0, "At most one result per learner, class and period (unique key)");
    let dupBlocked = false;
    try { const r = rows[0]; await db.rmaResult.create({ data: { classroomId: r.classroomId, studentId: r.studentId, period: r.period, score: 1, totalItems: 40 } }); } catch { dupBlocked = true; }
    assert(dupBlocked, "The database itself refuses a duplicate result");
    const focus = await db.rmaClassFocus.findMany();
    assert(focus.length >= 1 && focus.every((f) => Array.isArray(f.competencyIds)), "The class's weak competencies were stored");

    // erasing a learner removes their results; deleting a class removes its results and focus
    const victim = rows[0].studentId;
    await db.user.delete({ where: { id: victim } });
    assert((await db.rmaResult.count({ where: { studentId: victim } })) === 0, "Deleting a learner's account deletes their RMA results");
    const cid = rows[0].classroomId;
    await db.classroom.delete({ where: { id: cid } });
    assert((await db.rmaResult.count({ where: { classroomId: cid } })) === 0 && (await db.rmaClassFocus.count({ where: { classroomId: cid } })) === 0, "Deleting a class deletes its RMA results and focus");
  } finally {
    await db.$disconnect();
    const drop = new PrismaClient({ datasources: { db: { url: adminUrl.toString() } } });
    await drop.$executeRawUnsafe(`DROP DATABASE "${dbName}" WITH (FORCE)`); await drop.$disconnect();
  }
  console.log(`\nPOSTGRES PHASE 52 RESULTS: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}
main().catch((e) => { console.error("crashed:", e); process.exit(1); });
