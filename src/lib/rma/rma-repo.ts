/**
 * Phase 52: RMA persistence (PostgreSQL via Prisma, or the in-memory store in dev mode). Pure data access: who may read or change
 * what is decided in rma-service.ts.
 */
import crypto from "crypto";
import { fallbackStore, hasValidDatabaseUrl, prisma } from "../db";
import type { RmaPeriodCode } from "../../config/rma";

export interface RmaRecord {
  id: string;
  classroomId: string;
  studentId: string;
  period: RmaPeriodCode;
  score: number | null;
  totalItems: number | null;
  proficiencyLevel: string | null;
  notes: string | null;
  recordedById: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RmaRecordInput {
  score: number | null;
  totalItems: number | null;
  proficiencyLevel: string | null;
  notes: string | null;
}

export interface CompetencyRef {
  id: string;
  code: string;
  statement: string;
  unitTitle: string;
  termNumber: number | null;
}

const dbMode = () => hasValidDatabaseUrl;
const newId = (p: string) => `${p}_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

function toRecord(r: any): RmaRecord {
  return {
    id: r.id,
    classroomId: r.classroomId,
    studentId: r.studentId,
    period: r.period,
    score: r.score ?? null,
    totalItems: r.totalItems ?? null,
    proficiencyLevel: r.proficiencyLevel ?? null,
    notes: r.notes ?? null,
    recordedById: r.recordedById ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export const RmaRepo = {
  async listForClass(classroomId: string): Promise<RmaRecord[]> {
    if (dbMode()) return (await prisma.rmaResult.findMany({ where: { classroomId }, orderBy: { createdAt: "asc" } })).map(toRecord);
    return fallbackStore.rmaResults.filter((r) => r.classroomId === classroomId).map(toRecord);
  },

  async listForStudent(studentId: string): Promise<RmaRecord[]> {
    if (dbMode()) return (await prisma.rmaResult.findMany({ where: { studentId }, orderBy: { updatedAt: "desc" } })).map(toRecord);
    return fallbackStore.rmaResults.filter((r) => r.studentId === studentId).map(toRecord);
  },

  async upsert(classroomId: string, studentId: string, period: RmaPeriodCode, data: RmaRecordInput, recordedById: string): Promise<RmaRecord> {
    if (dbMode()) {
      const row = await prisma.rmaResult.upsert({
        where: { classroomId_studentId_period: { classroomId, studentId, period } },
        update: { ...data, recordedById },
        create: { classroomId, studentId, period, ...data, recordedById },
      });
      return toRecord(row);
    }
    const existing = fallbackStore.rmaResults.find((r) => r.classroomId === classroomId && r.studentId === studentId && r.period === period);
    if (existing) {
      Object.assign(existing, data, { recordedById, updatedAt: new Date() });
      return toRecord(existing);
    }
    const rec = { id: newId("rma"), classroomId, studentId, period, ...data, recordedById, createdAt: new Date(), updatedAt: new Date() };
    fallbackStore.rmaResults.push(rec);
    return toRecord(rec);
  },

  async remove(classroomId: string, studentId: string, period: RmaPeriodCode): Promise<boolean> {
    if (dbMode()) return (await prisma.rmaResult.deleteMany({ where: { classroomId, studentId, period } })).count > 0;
    const before = fallbackStore.rmaResults.length;
    fallbackStore.rmaResults = fallbackStore.rmaResults.filter((r) => !(r.classroomId === classroomId && r.studentId === studentId && r.period === period));
    return fallbackStore.rmaResults.length < before;
  },

  async getFocus(classroomId: string): Promise<Record<RmaPeriodCode, string[]>> {
    const rows: any[] = dbMode()
      ? await prisma.rmaClassFocus.findMany({ where: { classroomId } })
      : fallbackStore.rmaClassFocus.filter((f) => f.classroomId === classroomId);
    return {
      BOSY: rows.find((r) => r.period === "BOSY")?.competencyIds ?? [],
      EOSY: rows.find((r) => r.period === "EOSY")?.competencyIds ?? [],
    };
  },

  async setFocus(classroomId: string, period: RmaPeriodCode, competencyIds: string[], updatedById: string): Promise<void> {
    if (dbMode()) {
      await prisma.rmaClassFocus.upsert({
        where: { classroomId_period: { classroomId, period } },
        update: { competencyIds, updatedById },
        create: { classroomId, period, competencyIds, updatedById },
      });
      return;
    }
    const existing = fallbackStore.rmaClassFocus.find((f) => f.classroomId === classroomId && f.period === period);
    if (existing) Object.assign(existing, { competencyIds, updatedById, updatedAt: new Date() });
    else fallbackStore.rmaClassFocus.push({ id: newId("rmf"), classroomId, period, competencyIds, updatedById, createdAt: new Date(), updatedAt: new Date() });
  },

  /** Competencies of the curriculum in course order (for one grade level when the curriculum records it). */
  async listCompetencies(gradeLevel?: number): Promise<CompetencyRef[]> {
    if (dbMode()) {
      const rows = await prisma.competency.findMany({
        where: gradeLevel ? { unit: { term: { grade: { level: gradeLevel } } } } : undefined,
        select: { id: true, code: true, statement: true, unit: { select: { title: true, term: { select: { termNumber: true } } } } },
        orderBy: [{ unit: { term: { termNumber: "asc" } } }, { unit: { sequenceOrder: "asc" } }, { sequenceOrder: "asc" }],
      });
      return rows.map((c) => ({ id: c.id, code: c.code, statement: c.statement, unitTitle: c.unit.title, termNumber: c.unit.term.termNumber }));
    }
    const cur = fallbackStore.curriculum;
    if (gradeLevel && cur.grade?.level && cur.grade.level !== gradeLevel) return [];
    return [...cur.competencies]
      .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
      .map((c) => ({ id: c.id, code: c.code, statement: c.statement, unitTitle: cur.unit.title, termNumber: cur.term?.termNumber ?? null }));
  },

  /** Published lessons that teach each competency (through the lesson's skills), in course order. */
  async lessonsForCompetencies(competencyIds: string[]): Promise<Record<string, Array<{ id: string; title: string }>>> {
    const out: Record<string, Array<{ id: string; title: string }>> = Object.fromEntries(competencyIds.map((id) => [id, []]));
    if (competencyIds.length === 0) return out;
    if (dbMode()) {
      const lessons = await prisma.lesson.findMany({
        where: { status: "PUBLISHED", skills: { some: { skill: { competencyId: { in: competencyIds } } } } },
        select: { id: true, title: true, skills: { select: { skill: { select: { competencyId: true } } } } },
        orderBy: [{ unit: { term: { termNumber: "asc" } } }, { unit: { sequenceOrder: "asc" } }, { sequenceOrder: "asc" }, { createdAt: "asc" }],
      });
      for (const l of lessons) {
        for (const cid of new Set(l.skills.map((s) => s.skill.competencyId))) if (out[cid]) out[cid].push({ id: l.id, title: l.title });
      }
      return out;
    }
    const cur = fallbackStore.curriculum;
    const skillCompetency = new Map(cur.skills.map((s) => [s.id, s.competencyId]));
    for (const l of [...cur.lessons].filter((x) => x.status === "PUBLISHED").sort((a, b) => a.sequenceOrder - b.sequenceOrder)) {
      for (const cid of new Set((l.skillIds ?? []).map((sid) => skillCompetency.get(sid)).filter(Boolean) as string[])) {
        if (out[cid]) out[cid].push({ id: l.id, title: l.title });
      }
    }
    return out;
  },

  /** The competency a skill belongs to (null when the skill is unknown). */
  async competencyOfSkill(skillId: string): Promise<string | null> {
    if (dbMode()) return (await prisma.skill.findUnique({ where: { id: skillId }, select: { competencyId: true } }))?.competencyId ?? null;
    return fallbackStore.curriculum.skills.find((s) => s.id === skillId)?.competencyId ?? null;
  },
};
