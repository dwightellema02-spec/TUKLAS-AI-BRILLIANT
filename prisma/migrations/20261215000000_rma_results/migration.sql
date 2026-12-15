-- CreateEnum
CREATE TYPE "RmaPeriod" AS ENUM ('BOSY', 'EOSY');

-- CreateTable
CREATE TABLE "RmaResult" (
    "id" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "period" "RmaPeriod" NOT NULL,
    "score" INTEGER,
    "totalItems" INTEGER,
    "proficiencyLevel" TEXT,
    "notes" TEXT,
    "recordedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RmaResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RmaClassFocus" (
    "id" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "period" "RmaPeriod" NOT NULL,
    "competencyIds" TEXT[],
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RmaClassFocus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RmaResult_studentId_idx" ON "RmaResult"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "RmaResult_classroomId_studentId_period_key" ON "RmaResult"("classroomId", "studentId", "period");

-- CreateIndex
CREATE UNIQUE INDEX "RmaClassFocus_classroomId_period_key" ON "RmaClassFocus"("classroomId", "period");

-- AddForeignKey
ALTER TABLE "RmaResult" ADD CONSTRAINT "RmaResult_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RmaResult" ADD CONSTRAINT "RmaResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RmaClassFocus" ADD CONSTRAINT "RmaClassFocus_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

