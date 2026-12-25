import React, { useState, useEffect } from "react";
import { UserX } from "lucide-react";
import { StudentDetailView } from "@/components/teacher";
import { TutorFlagsCard } from "@/components/teacher/TutorFlagsCard";
import { StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { btnOutline } from "@/components/ui/styles";
import type { StudentDetailDTO } from "@/lib/teacher/teacher-types";

export interface TeacherStudentDetailPageProps {
  studentId: string;
  onNavigate?: (path: string) => void;
}

/** One learner of the teacher's classes. */
export default function TeacherStudentDetailPage({ studentId, onNavigate }: TeacherStudentDetailPageProps) {
  const [detail, setDetail] = useState<StudentDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchStudentDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teacher/students/${studentId}`);
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("This learner is not in one of your classes, so you cannot open their records.");
        }
        throw new Error("The learner's records could not be loaded.");
      }
      const json = await res.json();
      setDetail(json.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "The learner's records could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentDetail();
  }, [studentId]);

  if (loading) return <PageState loading title="Loading the learner's profile..." />;
  if (error || !detail) return <PageState icon={<UserX />} title="We couldn't open this learner" text={error ?? undefined} onRetry={fetchStudentDetail} action={<button type="button" onClick={() => handleNav("/teacher/students")} className={btnOutline}>Back to Students</button>} />;

  return (
    <StaffPage>
      <StudentDetailView
        detail={detail}
        onBack={() => handleNav("/teacher/students")}
        onNavigateSkill={(skillId) => handleNav(`/teacher/students?skillId=${skillId}`)}
        onNavigateLesson={(lessonId) => handleNav(`/teacher/lessons/${lessonId}/edit`)}
        onOpenInsights={() => handleNav(`/teacher/students/${studentId}/insights`)}
        flags={<TutorFlagsCard studentId={studentId} />}
      />
    </StaffPage>
  );
}
