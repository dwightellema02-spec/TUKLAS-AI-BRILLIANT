import React, { ReactNode } from "react";
import { CircleCheck, FilePenLine, GraduationCap, Users } from "lucide-react";

export interface TeacherStatsOverviewProps {
  stats: {
    totalStudents: number;
    activeStudents: number;
    recentlyActiveStudents: number;
    inactiveStudents: number;
    publishedLessonsCount: number;
    draftLessonsCount: number;
    activeClassesCount: number;
  };
  onNavigateStudents?: () => void;
  onNavigateLessons?: () => void;
  onNavigateClasses?: () => void;
}

/** One number that opens the page it comes from. */
function Tile({ icon, color, label, value, text, onOpen }: { icon: ReactNode; color: string; label: string; value: number; text: ReactNode; onOpen?: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="min-w-0 h-full flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-2.5 bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-3.5 sm:p-4 text-left hover:border-tuklas-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary">
      <span aria-hidden="true" className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5 sm:[&>svg]:w-6 sm:[&>svg]:h-6 ${color}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-tuklas-topbar leading-snug">{label}</span>
        <span className="block mt-0.5 text-2xl font-bold text-tuklas-topbar leading-tight">{value}</span>
        <span className="block mt-0.5 text-[13px] text-slate-600 leading-snug">{text}</span>
      </span>
    </button>
  );
}

/** The four numbers at the top of the teacher's dashboard. */
export function TeacherStatsOverview({ stats, onNavigateStudents, onNavigateLessons, onNavigateClasses }: TeacherStatsOverviewProps) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 xl:gap-5">
      <Tile icon={<Users />} color="bg-[#DDE9FE] text-tuklas-primary" label="Learners" value={stats.totalStudents} text={<>{stats.recentlyActiveStudents} active this week • {stats.inactiveStudents} inactive</>} onOpen={onNavigateStudents} />
      <Tile icon={<CircleCheck />} color="bg-[#DCFCE7] text-[#15803D]" label="Published Lessons" value={stats.publishedLessonsCount} text="Ready for learners" onOpen={onNavigateLessons} />
      <Tile icon={<FilePenLine />} color="bg-[#FEF3C7] text-[#92400E]" label="Draft and In Review" value={stats.draftLessonsCount} text="Learners cannot see these yet" onOpen={onNavigateLessons} />
      <Tile icon={<GraduationCap />} color="bg-[#E0E7FF] text-[#3730A3]" label="Active Classes" value={stats.activeClassesCount} text="Open to manage" onOpen={onNavigateClasses} />
    </div>
  );
}
