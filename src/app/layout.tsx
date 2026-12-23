import React, { ReactNode } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { PrivacyGate } from "@/components/privacy/PrivacyGate";
import { ConnectionNotice } from "@/components/shared/ConnectionNotice";
import { LearnerShell } from "@/components/shared/LearnerShell";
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
  const { user } = useAuth();
  // Signed-in learners get the learner layout (sidebar / bottom tabs) on their pages; everyone else keeps the top bar.
  const shared = currentPath.startsWith("/account");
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
  return (
    <div className="min-h-screen flex flex-col bg-tuklas-canvas text-slate-900 selection:bg-teal-100 selection:text-teal-900">
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />
      <main className="flex-1" id="main-content">
        {children}
      </main>
      <Footer onNavigate={onNavigate} />
      <PrivacyGate />
      <ConnectionNotice />
    </div>
  );
}
