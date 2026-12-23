import React, { ReactNode } from "react";
import { AccessCard } from "@/components/shared/AccessCard";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { useAuth } from "@/lib/auth/auth-context";

/**
 * Learner and teacher pages say who they are for when nobody is signed in or the account is of another kind. This is only
 * what the visitor sees: the server checks the account again on every request.
 */
export function AccessGate({ path, onNavigate, children }: { path: string; onNavigate?: (path: string) => void; children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const go = (to: string) => (onNavigate ? onNavigate(to) : (window.location.pathname = to));
  const area = path.match(/^\/(student|teacher)(\/|$)/)?.[1];
  if (loading || !area) return <>{children}</>;
  if (!user)
    return area === "student" ? (
      <AccessCard title="Student Area Protected" text="Please sign in with a Student account to access your learning dashboard, lessons, adaptive practice, and skill mastery." signIn="Sign In as Student" role="STUDENT" onHome={() => go("/")} />
    ) : (
      <AccessCard title="Teacher Area Protected" text="Please sign in with a Teacher or Administrator account to manage lessons and monitor student progress." signIn="Sign In as Teacher" role="TEACHER" onHome={() => go("/")} />
    );
  if (area === "teacher" && user.role !== "TEACHER" && user.role !== "ADMIN")
    return (
      <AccessCard
        restricted
        title="Role Access Restricted"
        text={<>Your account role is <b className="text-tuklas-topbar">{user.role}</b>. Student accounts cannot view teacher pages or class analytics.</>}
        action={
          <>
            <button type="button" onClick={() => go("/student")} className={`${btnPrimary} w-full`}>Go to Student Dashboard</button>
            <button type="button" onClick={() => logout()} className={`${btnOutline} w-full`}>Sign Out</button>
          </>
        }
      />
    );
  return <>{children}</>;
}
