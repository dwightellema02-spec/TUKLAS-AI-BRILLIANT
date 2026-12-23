import React, { ReactNode } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { PrivacyGate } from "@/components/privacy/PrivacyGate";
import { ConnectionNotice } from "@/components/shared/ConnectionNotice";
import { AccessGate } from "@/components/shared/AccessGate";
import { LearnerShell } from "@/components/shared/LearnerShell";
import { StaffShell } from "@/components/shared/StaffShell";
import { ShellFrame } from "@/components/shared/shell/ShellFrame";
import { useAuth } from "@/lib/auth/auth-context";

export interface RootLayoutProps {
  children: ReactNode;
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export default function RootLayout({
  children,
  currentPath = "/",
  onNavigate,
}: RootLayoutProps) {
  const { user, loading } = useAuth();
  // Signed-in learners get the learner layout (sidebar / bottom tabs), teachers and administrators get theirs (one navy bar).
  // The home page, the privacy notice and anyone not signed in keep the public top bar.
  const shared = currentPath.startsWith("/account");
  if (loading && !user && (shared || /^\/(student|teacher|admin)(\/|$)/.test(currentPath))) return <><ShellFrame path={currentPath} /><ConnectionNotice /></>;
  if (user?.role === "STUDENT" && (currentPath.startsWith("/student") || shared)) {
    return (
      <>
        <LearnerShell currentPath={currentPath} onNavigate={onNavigate} footer={<Footer onNavigate={onNavigate} compact />}>
          {children}
        </LearnerShell>
        <PrivacyGate />
        <ConnectionNotice />
      </>
    );
  }
  const staffPage = shared || /^\/(teacher|admin|student)(\/|$)/.test(currentPath); // a teacher may also open a learner page, for example a lesson
  if ((user?.role === "TEACHER" || user?.role === "ADMIN") && staffPage) {
    return (
      <>
        <StaffShell currentPath={currentPath} onNavigate={onNavigate} footer={<Footer onNavigate={onNavigate} compact />}>
          {children}
        </StaffShell>
        <PrivacyGate />
        <ConnectionNotice />
      </>
    );
  }
  return (
    <div className="min-h-screen flex flex-col bg-tuklas-canvas text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />
      <main className="flex-1" id="main-content">
        <AccessGate path={currentPath} onNavigate={onNavigate}>{children}</AccessGate>
      </main>
      <Footer onNavigate={onNavigate} />
      <PrivacyGate />
      <ConnectionNotice />
    </div>
  );
}
