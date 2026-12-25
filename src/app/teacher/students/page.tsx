import React, { useState, useEffect } from "react";
import { StudentTable } from "@/components/teacher";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { noteError } from "@/components/ui/styles";
import type { StudentListItemDTO } from "@/lib/teacher/teacher-types";

export interface TeacherStudentsPageProps {
  onNavigate?: (path: string) => void;
}

/** All learners in the teacher's classes. */
export default function TeacherStudentsPage({ onNavigate }: TeacherStudentsPageProps) {
  const [students, setStudents] = useState<StudentListItemDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  const fetchStudents = async (p = 1, query = "") => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: p.toString(),
        limit: "20",
      });
      if (query.trim()) params.set("search", query.trim());

      const res = await fetch(`/api/teacher/students?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Failed to load student roster (${res.status})`);
      }
      const json = await res.json();
      setStudents(json.data.students || []);
      setTotal(json.data.total || 0);
      setPage(json.data.page || 1);
      setTotalPages(json.data.totalPages || 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(1, search);
  }, []);

  const handleSearchChange = (q: string) => {
    setSearch(q);
    fetchStudents(1, q);
  };

  return (
    <StaffPage>
      <StaffHead title="Students" text="See each learner's current lesson, accuracy, mastery and last activity. Open a learner to see the evidence behind their results." />
      {error && (
        <div role="alert" className={`${noteError} mt-4 flex items-center justify-between gap-3`}>
          <span>{error}</span>
          <button type="button" onClick={() => fetchStudents(page, search)} className="shrink-0 min-h-[34px] px-3 rounded-lg border border-[#F3C1BD] bg-white font-semibold hover:bg-[#FEF3F2]">Try again</button>
        </div>
      )}
      <div className="mt-5">
        <StudentTable
          students={students}
          total={total}
          page={page}
          totalPages={totalPages}
          search={search}
          onSearchChange={handleSearchChange}
          onPageChange={(p) => fetchStudents(p, search)}
          onSelectStudent={(studentId) => handleNav(`/teacher/students/${studentId}`)}
          loading={loading}
        />
      </div>
    </StaffPage>
  );
}
