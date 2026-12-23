import React, { ReactNode, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Route,
  PenLine,
  ClipboardCheck,
  BarChart3,
  Bot,
  LogOut,
  Menu,
  X,
  UserCircle,
} from "lucide-react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { useAuth } from "@/lib/auth/auth-context";

/**
 * Learner layout (layout only): desktop navy sidebar, mobile navy header with a bottom tab bar.
 * Every item goes to a page that already exists, or to a section of the learner dashboard.
 * "AI Tutor" asks the dashboard to open its existing tutor panel through a window event.
 */

export const OPEN_TUTOR_EVENT = "tuklas:open-tutor";

type Target = { path: string } | { section: string } | { tutor: true };

interface NavItem {
  id: string;
  label: string;
  short?: string;
  icon: React.ComponentType<{ className?: string }>;
  target: Target;
}

const NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, target: { path: "/student" } },
  { id: "classes", label: "My Classes", icon: Users, target: { section: "my-classes" } },
  { id: "path", label: "Learning Path", icon: Route, target: { path: "/student/learning-path" } },
  { id: "practice", label: "Practice History", short: "Practice", icon: PenLine, target: { path: "/student/practice-history" } },
  { id: "assessments", label: "Assessments", icon: ClipboardCheck, target: { path: "/student/assessments" } },
  { id: "progress", label: "My Progress / Mastery", short: "Mastery", icon: BarChart3, target: { section: "my-progress" } },
  { id: "tutor", label: "AI Tutor", icon: Bot, target: { tutor: true } },
];

const MOBILE_TABS = ["dashboard", "path", "practice", "progress", "assessments"];

function initialsOf(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

function isActive(item: NavItem, path: string) {
  if (!("path" in item.target)) return false;
  const p = item.target.path;
  if (p === "/student") return path === "/student" || path === "/student/";
  if (item.id === "practice") return path.startsWith("/student/practice");
  return path.startsWith(p);
}

export function LearnerShell({
  children,
  currentPath,
  onNavigate,
  footer,
}: {
  children: ReactNode;
  currentPath: string;
  onNavigate?: (path: string) => void;
  footer?: ReactNode;
}) {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));

  // Scroll to a dashboard section, waiting for the dashboard to load when coming from another page.
  const scrollToSection = (id: string) => {
    const started = Date.now();
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (Date.now() - started < 5000) window.setTimeout(tryScroll, 150);
    };
    tryScroll();
  };

  const onDashboard = currentPath === "/student" || currentPath === "/student/";

  const activate = (item: NavItem) => {
    setDrawerOpen(false);
    const t = item.target;
    if ("path" in t) return go(t.path);
    if (!onDashboard) go("/student");
    if ("section" in t) return scrollToSection(t.section);
    window.setTimeout(() => window.dispatchEvent(new Event(OPEN_TUTOR_EVENT)), onDashboard ? 0 : 300);
  };

  const navButton = (item: NavItem, variant: "sidebar" | "drawer") => {
    const Icon = item.icon;
    const active = isActive(item, currentPath);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => activate(item)}
        aria-current={active ? "page" : undefined}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors text-left ${
          active
            ? "bg-tuklas-nav-active text-white shadow-nav-active"
            : variant === "sidebar"
            ? "text-blue-100/85 hover:bg-white/10 hover:text-white"
            : "text-blue-50 hover:bg-white/10"
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{item.label}</span>
      </button>
    );
  };

  const initials = initialsOf(user?.name);
  const gradeLabel = "Grade 7 Learner";

  return (
    <div className="min-h-screen bg-tuklas-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[225px] bg-tuklas-sidebar flex-col z-40" aria-label="Learner navigation">
        <div className="pt-6 pb-5 flex justify-center">
          <button type="button" onClick={() => go("/")} aria-label="Tuklas home" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300">
            <TuklasLogo variant="stacked" />
          </button>
        </div>
        <nav className="px-3 space-y-1 flex-1 overflow-y-auto">{NAV.map((n) => navButton(n, "sidebar"))}</nav>
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-blue-200 hover:text-red-200 hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
        <img src="/images/sidebar-school-bg.png" alt="" aria-hidden="true" className="w-full object-cover shrink-0 max-h-[34vh] object-top" />
      </aside>

      {/* Desktop top bar */}
      <header className="hidden lg:flex fixed top-0 right-0 left-[225px] h-16 items-center justify-end px-8 bg-tuklas-canvas/90 backdrop-blur z-30">
        <button type="button" onClick={() => go("/account")} className="flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-white/70" title="My account">
          <span className="w-9 h-9 rounded-full bg-tuklas-topbar text-white text-xs font-bold flex items-center justify-center">{initials}</span>
          <span className="text-left leading-tight">
            <span className="block text-sm font-bold text-slate-900 max-w-[180px] truncate">{user?.name}</span>
            <span className="block text-[11px] text-slate-500">{gradeLabel}</span>
          </span>
        </button>
      </header>

      {/* Mobile header */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-tuklas-topbar flex items-center justify-between px-3">
        <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-expanded={drawerOpen} className="p-2 rounded-lg text-white hover:bg-white/10">
          <Menu className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => go("/")} aria-label="Tuklas home">
          <TuklasLogo variant="horizontal" subtitle="" />
        </button>
        <button type="button" onClick={() => go("/account")} aria-label="My account" className="w-9 h-9 rounded-full bg-white/15 text-white text-xs font-bold flex items-center justify-center">
          {initials}
        </button>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-tuklas-sidebar p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <TuklasLogo variant="horizontal" />
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="p-2 text-white rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1 flex-1 overflow-y-auto">{NAV.map((n) => navButton(n, "drawer"))}</nav>
            <div className="pt-3 border-t border-white/10 space-y-1">
              <button type="button" onClick={() => { setDrawerOpen(false); go("/account"); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-blue-50 hover:bg-white/10">
                <UserCircle className="w-4 h-4" />
                <span>My Account</span>
              </button>
              <button type="button" onClick={() => logout()} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-blue-200 hover:text-red-200 hover:bg-white/10">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="lg:pl-[225px] lg:pt-16 pb-20 lg:pb-0">
        <main id="main-content">{children}</main>
        {footer}
      </div>

      {/* Mobile bottom tabs */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 grid grid-cols-5" aria-label="Learner tabs">
        {MOBILE_TABS.map((id) => {
          const item = NAV.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = isActive(item, currentPath);
          return (
            <button
              key={id}
              type="button"
              onClick={() => activate(item)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold ${active ? "text-tuklas-primary" : "text-slate-500"}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.short ?? item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile floating AI tutor button (dashboard only) */}
      {onDashboard && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(OPEN_TUTOR_EVENT))}
          className="lg:hidden fixed right-3 bottom-20 z-40 flex items-center gap-2 bg-tuklas-primary text-white rounded-full pl-1.5 pr-4 py-1.5 shadow-lg"
        >
          <img src="/images/tuklas-ai-robot.png" alt="" aria-hidden="true" className="w-9 h-9 object-contain bg-white rounded-full" />
          <span className="text-left leading-tight">
            <span className="block text-[11px] font-bold">Need Help?</span>
            <span className="block text-[10px] text-blue-100">Ask Tuklas AI Tutor</span>
          </span>
        </button>
      )}
    </div>
  );
}
