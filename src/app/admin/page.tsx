import React from "react";
import { Database, Server } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { useAdmin } from "@/lib/admin/use-admin";
import { CreateAccountCard, PrivacyTasksCard, SecurityActivityCard, StaffAccountsCard } from "@/components/admin/AdminCards";
import { AccessCard } from "@/components/shared/AccessCard";
import { Chip, StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { StatTile } from "@/components/ui/StatTile";

export interface AdminPageProps {
  onNavigate?: (path: string) => void;
}

const duration = (seconds: number) => {
  const m = Math.floor(seconds / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d > 0 ? `${d} day${d === 1 ? "" : "s"}` : h > 0 ? `${h} hour${h === 1 ? "" : "s"}` : `${Math.max(m, 1)} min`;
};

export default function AdminPage({ onNavigate }: AdminPageProps) {
  const { user, loading, dbStatus } = useAuth();
  const admin = useAdmin(user?.role === "ADMIN");
  const goHome = () => (onNavigate ? onNavigate("/") : (window.location.pathname = "/"));

  if (loading) return <PageState loading title="Loading..." />;
  if (!user) return <AccessCard title="Administrator Access Protected" text="Account management, teacher verification and privacy tasks need an administrator account." signIn="Sign In as Admin" role="ADMIN" onHome={goHome} />;
  if (user.role !== "ADMIN") return <AccessCard restricted title="Unauthorized Access" text={<>Your account has the role <b className="text-tuklas-topbar">{user.role}</b>. Only an administrator can open this page.</>} signIn="Switch to Administrator Account" role="ADMIN" onHome={goHome} />;

  const staff = admin.accounts ?? [];
  const teachers = staff.filter((a) => a.role === "TEACHER");
  const verified = teachers.filter((a) => admin.mathVerified.has(a.id));
  const count = (n: number) => (admin.accounts === null ? "..." : n);

  return (
    <StaffPage>
      <StaffHead
        title="Account Management & Teacher Verification"
        text="Create staff accounts, verify Mathematics teachers and handle data privacy requests"
        chips={
          <>
            <Chip icon={<Database />}>{dbStatus?.provider === "neon-postgresql" ? "PostgreSQL database" : "Demo store (no database)"}</Chip>
            {admin.uptime !== null && <Chip icon={<Server />}>Server running for {duration(admin.uptime)}</Chip>}
          </>
        }
      />
      <div className="mt-5 grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatTile className="bg-white! shadow-card" label="Staff Accounts" value={count(staff.length)} />
        <StatTile className="bg-white! shadow-card" label="Teachers" value={count(teachers.length)} />
        <StatTile className="bg-white! shadow-card" label="Verified for Mathematics" value={count(verified.length)} />
        <StatTile className="bg-white! shadow-card" label="Waiting for Verification" value={count(teachers.filter((a) => !admin.mathVerified.has(a.id) && !a.disabled).length)} />
      </div>
      <div data-testid="admin-accounts" className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2.04fr)_minmax(0,1fr)] items-start">
        <div className="xl:space-y-5 min-w-0 max-xl:contents">
          <StaffAccountsCard admin={admin} me={user.id} />
          <SecurityActivityCard className="max-xl:order-last" audit={admin.audit} names={new Map(staff.map((a) => [a.id, a.name]))} />
        </div>
        <div className="xl:space-y-5 min-w-0 max-xl:contents">
          <CreateAccountCard admin={admin} />
          <PrivacyTasksCard admin={admin} />
        </div>
      </div>
    </StaffPage>
  );
}
