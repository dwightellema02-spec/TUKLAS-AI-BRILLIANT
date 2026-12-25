/**
 * Phase 52: Rapid Mathematics Assessment (RMA) results in the platform.
 *
 * What it does, matching the study:
 *  - the class teacher copies each learner's BOSY and EOSY RMA score and proficiency classification from the school's official
 *    record (stored exactly as written, never estimated), and marks the competencies the class's RMA results showed as weak;
 *  - the class summary gives, for each period separately, the frequency and percentage of learners per classification, the
 *    arithmetic mean score and the Mean Percentage Score, plus a descriptive BOSY-to-EOSY comparison of the same learners;
 *  - a coded export (no names, no emails) serves as the RMA Data Recording Sheet;
 *  - a learner who has not practised enough yet starts at a level that follows their RMA result, and the marked competencies
 *    become their suggested starting topics. Once they practise, their own results take over (Phase 9 rules).
 *
 * Rules: only the class's teacher (or an administrator) reads or changes a class's results; only learners enrolled in the class
 * can have results there; learners never see their classification or score label, only where they start.
 */
import { dbService } from "../db";
import { ClassroomError, ClassroomService, type Actor } from "../classroom/classroom-service";
import { ClassroomRepo } from "../classroom/classroom-repo";
import { pseudonymFor } from "../privacy/pseudonym";
import { KNOWN_RMA_LEVELS, RMA_CONFIG, RMA_PERIODS, type RmaPeriodCode, type RmaSupportTier } from "../../config/rma";
import { RmaRepo, type CompetencyRef, type RmaRecord, type RmaRecordInput } from "./rma-repo";
import { compareBosyEosy, knownLevel, percentOf, summarizePeriod, tierFor, type RmaChangeSummary, type RmaPeriodSummary } from "./rma-stats";

const MAX_ROWS_PER_SAVE = 80; // same as the class size limit

export interface RmaEntryView {
  score: number | null;
  totalItems: number | null;
  percent: number | null;
  proficiencyLevel: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface RmaClassView {
  classroom: { id: string; name: string; gradeLevel: number; schoolYear: string; archived: boolean };
  knownLevels: string[];
  competencies: CompetencyRef[];
  focus: Record<RmaPeriodCode, string[]>;
  students: Array<{ id: string; name: string; code: string; BOSY: RmaEntryView | null; EOSY: RmaEntryView | null }>;
  summary: { BOSY: RmaPeriodSummary; EOSY: RmaPeriodSummary; change: RmaChangeSummary };
}

export interface RmaStartingPoint {
  classroomId: string;
  period: RmaPeriodCode;
  tier: RmaSupportTier | null;
  basis: "CLASSIFICATION" | "SCORE" | null;
  startDifficulty: "EASY" | "MEDIUM" | "HARD" | null;
  focusCompetencyIds: string[];
}

/** What reaches the learner's browser: no classification, no score, no support tier (it would hint at the classification). */
export interface RmaStudentFocusDTO {
  period: RmaPeriodCode;
  startDifficulty: "EASY" | "MEDIUM" | "HARD" | null;
  message: string;
  topics: Array<{ competencyId: string; code: string; statement: string; lessons: Array<{ id: string; title: string }> }>;
}

// ------------------------------------------------------------------------------------------
// Input checks
// ------------------------------------------------------------------------------------------
const bad = (m: string) => new ClassroomError(m, 400);

function parsePeriod(input: unknown): RmaPeriodCode {
  if (typeof input !== "string" || !(RMA_PERIODS as readonly string[]).includes(input)) throw bad("Choose the period: BOSY or EOSY.");
  return input as RmaPeriodCode;
}

function parseCount(input: unknown, label: string, min: number, max: number): number | null {
  if (input === undefined || input === null || input === "") return null;
  const n = typeof input === "number" ? input : typeof input === "string" && /^\s*\d+\s*$/.test(input) ? Number(input) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) throw bad(`${label} must be a whole number from ${min} to ${max}.`);
  return n;
}

/** The classification as written; a known label is stored in its usual spelling. Letters, spaces, hyphens and apostrophes only. */
function parseLevel(input: unknown): string | null {
  if (input === undefined || input === null) return null;
  if (typeof input !== "string") throw bad("The proficiency classification must be text.");
  const t = input.replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (t.length > RMA_CONFIG.maxLevelLength || !/^[A-Za-zÑñ][A-Za-zÑñ '\-]*$/.test(t)) {
    throw bad(`Type the classification as written on the record (letters only, up to ${RMA_CONFIG.maxLevelLength} characters).`);
  }
  return knownLevel(t) ?? t;
}

function parseNotes(input: unknown): string | null {
  if (input === undefined || input === null) return null;
  if (typeof input !== "string") throw bad("Notes must be text.");
  const t = input.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (t.length > RMA_CONFIG.maxNotesLength) throw bad(`Notes can be at most ${RMA_CONFIG.maxNotesLength} characters.`);
  return t;
}

function toEntryView(r: RmaRecord | undefined): RmaEntryView | null {
  if (!r) return null;
  return { score: r.score, totalItems: r.totalItems, percent: percentOf(r), proficiencyLevel: r.proficiencyLevel, notes: r.notes, updatedAt: new Date(r.updatedAt).toISOString() };
}

const periodRank = (p: RmaPeriodCode) => (p === "EOSY" ? 1 : 0);

/** A CSV cell. Values are already restricted, but a leading = + - @ is still neutralised so a spreadsheet never runs it. */
function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// ------------------------------------------------------------------------------------------
// Service
// ------------------------------------------------------------------------------------------
export const RmaService = {
  /** Everything the teacher's RMA screen shows for one class. */
  async getClassView(actor: Actor, classId: string): Promise<RmaClassView> {
    const cls = await ClassroomService.getManageable(actor, classId);
    const enrollments = await ClassroomRepo.listEnrollments([cls.id]);
    const enrolledIds = new Set(enrollments.map((e) => e.studentId));
    const records = (await RmaRepo.listForClass(cls.id)).filter((r) => enrolledIds.has(r.studentId)); // a learner who left the class drops out of it

    const students = [] as RmaClassView["students"];
    for (const e of enrollments) {
      const user: any = await dbService.findUserById(e.studentId);
      const mine = records.filter((r) => r.studentId === e.studentId);
      students.push({
        id: e.studentId,
        name: user?.name ?? "Student",
        code: pseudonymFor(e.studentId),
        BOSY: toEntryView(mine.find((r) => r.period === "BOSY")),
        EOSY: toEntryView(mine.find((r) => r.period === "EOSY")),
      });
    }
    students.sort((a, b) => a.name.localeCompare(b.name));

    const competencies = await RmaRepo.listCompetencies(cls.gradeLevel);
    const known = new Set(competencies.map((c) => c.id));
    const focus = await RmaRepo.getFocus(cls.id);

    return {
      classroom: { id: cls.id, name: cls.name, gradeLevel: cls.gradeLevel, schoolYear: cls.schoolYear, archived: !!cls.archivedAt },
      knownLevels: [...KNOWN_RMA_LEVELS],
      competencies,
      focus: { BOSY: focus.BOSY.filter((id) => known.has(id)), EOSY: focus.EOSY.filter((id) => known.has(id)) },
      students,
      summary: {
        BOSY: summarizePeriod(records.filter((r) => r.period === "BOSY"), enrollments.length),
        EOSY: summarizePeriod(records.filter((r) => r.period === "EOSY"), enrollments.length),
        change: compareBosyEosy(students.map((s) => ({ bosy: s.BOSY, eosy: s.EOSY }))),
      },
    };
  },

  /**
   * Save one period's results for some or all learners of the class, and/or the class's weak competencies for that period.
   * A row with no score, no classification and no notes (or with clear: true) removes that learner's record for the period.
   */
  async saveClassResults(
    actor: Actor,
    classId: string,
    body: { period?: unknown; results?: unknown; focusCompetencyIds?: unknown },
  ): Promise<{ view: RmaClassView; saved: number; cleared: number }> {
    const cls = await ClassroomService.getManageable(actor, classId);
    if (cls.archivedAt) throw new ClassroomError("This class is archived. Restore it to change its RMA results.", 409);
    const period = parsePeriod(body?.period);
    if (body.results === undefined && body.focusCompetencyIds === undefined) throw bad("Send the results, the weak competencies, or both.");

    // ---- check everything first, then write (a bad row never leaves a half-saved class)
    const enrolled = new Set((await ClassroomRepo.listEnrollments([cls.id])).map((e) => e.studentId));
    const rows: Array<{ studentId: string; clear: boolean; data: RmaRecordInput }> = [];
    if (body.results !== undefined) {
      if (!Array.isArray(body.results)) throw bad("results must be a list.");
      if (body.results.length > MAX_ROWS_PER_SAVE) throw bad(`At most ${MAX_ROWS_PER_SAVE} learners per save.`);
      const seen = new Set<string>();
      for (const raw of body.results as any[]) {
        if (!raw || typeof raw !== "object") throw bad("Each result must be an object.");
        if (typeof raw.studentId !== "string" || !raw.studentId) throw bad("Each result needs the learner.");
        if (seen.has(raw.studentId)) throw bad("A learner appears twice in the same save.");
        seen.add(raw.studentId);
        if (!enrolled.has(raw.studentId)) throw new ClassroomError("That learner is not in this class.", 404);
        const totalItems = parseCount(raw.totalItems, "The number of items", 1, RMA_CONFIG.maxItems);
        const score = parseCount(raw.score, "The score", 0, RMA_CONFIG.maxItems);
        if (score !== null && totalItems !== null && score > totalItems) throw bad("A score cannot be higher than the number of items.");
        const proficiencyLevel = parseLevel(raw.proficiencyLevel);
        const notes = parseNotes(raw.notes);
        // the number of items alone is not a result (the screen sends the class's usual number of items with every row)
        const clear = raw.clear === true || (score === null && proficiencyLevel === null && notes === null);
        rows.push({ studentId: raw.studentId, clear, data: { score, totalItems, proficiencyLevel, notes } });
      }
    }

    let focusIds: string[] | null = null;
    if (body.focusCompetencyIds !== undefined) {
      if (!Array.isArray(body.focusCompetencyIds) || body.focusCompetencyIds.some((x) => typeof x !== "string")) throw bad("focusCompetencyIds must be a list of competency ids.");
      focusIds = [...new Set(body.focusCompetencyIds as string[])];
      if (focusIds.length > RMA_CONFIG.maxFocusCompetencies) throw bad(`At most ${RMA_CONFIG.maxFocusCompetencies} competencies.`);
      const known = new Set((await RmaRepo.listCompetencies(cls.gradeLevel)).map((c) => c.id));
      if (focusIds.some((id) => !known.has(id))) throw bad("One of the chosen competencies is not in this grade's curriculum.");
    }

    // ---- write
    let saved = 0, cleared = 0;
    const touched = new Set<string>();
    for (const r of rows) {
      if (r.clear) {
        if (await RmaRepo.remove(cls.id, r.studentId, period)) { cleared++; touched.add(r.studentId); }
      } else {
        await RmaRepo.upsert(cls.id, r.studentId, period, r.data, actor.userId);
        saved++;
        touched.add(r.studentId);
      }
    }
    if (focusIds) {
      const before = (await RmaRepo.getFocus(cls.id))[period];
      await RmaRepo.setFocus(cls.id, period, focusIds, actor.userId);
      if (before.join("|") !== focusIds.join("|")) for (const id of enrolled) touched.add(id);
    }

    // a learner's next-step recommendation is worked out again on their next visit, so a new starting point applies at once
    for (const studentId of touched) await dbService.supersedeActiveRecommendations(studentId).catch(() => undefined);

    await dbService
      .recordAudit({ actorId: actor.userId, action: "rma.results.save", targetType: "classroom", targetId: cls.id, detail: { period, saved, cleared, focus: focusIds?.length ?? null } })
      .catch(() => undefined);

    return { view: await this.getClassView(actor, classId), saved, cleared };
  },

  /** The RMA Data Recording Sheet: one row per learner and period, with a code instead of the name. Notes are left out (they may name people). */
  async exportClassCsv(actor: Actor, classId: string): Promise<{ filename: string; csv: string }> {
    const view = await this.getClassView(actor, classId);
    const lines = [["learner_code", "school_year", "period", "score", "total_items", "percent", "proficiency_classification"].join(",")];
    const byCode = [...view.students].sort((a, b) => a.code.localeCompare(b.code));
    for (const s of byCode) {
      for (const p of RMA_PERIODS) {
        const e = s[p];
        if (!e) continue;
        lines.push([s.code, view.classroom.schoolYear, p, e.score, e.totalItems, e.percent, e.proficiencyLevel].map(csvCell).join(","));
      }
    }
    const safeName = view.classroom.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "class";
    return { filename: `rma-${safeName}-${view.classroom.schoolYear}.csv`, csv: lines.join("\n") + "\n" };
  },

  /**
   * Where a learner starts, from their most recent RMA record in an active class (EOSY counts as more recent than BOSY).
   * Null when there is no record, or when the record gives no usable classification or score and the class marked no topics.
   */
  async startingPointFor(studentId: string): Promise<RmaStartingPoint | null> {
    const enrollments = await ClassroomRepo.listEnrollmentsForStudent(studentId);
    const active = new Set<string>();
    for (const e of enrollments) {
      const cls = await ClassroomRepo.getById(e.classroomId);
      if (cls && !cls.archivedAt) active.add(cls.id);
    }
    if (active.size === 0) return null;
    const records = (await RmaRepo.listForStudent(studentId))
      .filter((r) => active.has(r.classroomId))
      .sort((a, b) => periodRank(b.period) - periodRank(a.period) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    for (const r of records) {
      const t = tierFor(r);
      const focus = await RmaRepo.getFocus(r.classroomId);
      const focusCompetencyIds = focus[r.period].length ? focus[r.period] : focus[r.period === "EOSY" ? "BOSY" : "EOSY"];
      if (!t && focusCompetencyIds.length === 0) continue;
      return {
        classroomId: r.classroomId,
        period: r.period,
        tier: t?.tier ?? null,
        basis: t?.basis ?? null,
        startDifficulty: t ? RMA_CONFIG.tierStartDifficulty[t.tier] : null,
        focusCompetencyIds,
      };
    }
    return null;
  },

  /** What the learner's dashboard shows. Never the classification or score: only where they start and which topics come first. */
  async studentFocus(studentId: string): Promise<RmaStudentFocusDTO | null> {
    const sp = await this.startingPointFor(studentId);
    if (!sp) return null;
    const competencies = await RmaRepo.listCompetencies();
    const lessons = await RmaRepo.lessonsForCompetencies(sp.focusCompetencyIds);
    const topics = sp.focusCompetencyIds
      .map((id) => competencies.find((c) => c.id === id))
      .filter((c): c is CompetencyRef => !!c)
      .map((c) => ({ competencyId: c.id, code: c.code, statement: c.statement, lessons: lessons[c.id] ?? [] }));
    const lead = "Your teacher used your Rapid Mathematics Assessment (RMA) results to choose where you start.";
    const message =
      sp.tier === "NEEDS_SUPPORT" ? `${lead} You will begin with easier questions and build up step by step.`
      : sp.tier === "DEVELOPING" ? `${lead} You will begin with easier questions and move up as you practise.`
      : sp.tier === "ON_TRACK" ? `${lead} You will begin with medium questions. Your own practice decides what comes next.`
      : "Your teacher used your class's Rapid Mathematics Assessment (RMA) results to suggest topics to start with.";
    return { period: sp.period, startDifficulty: sp.startDifficulty, message, topics };
  },
};
