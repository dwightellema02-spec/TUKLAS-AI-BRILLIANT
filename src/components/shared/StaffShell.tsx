import React, { ReactNode, useEffect, useRef, useState } from "react";
import { BookOpen, ChartNoAxesColumn, Check, ClipboardCheck, GraduationCap, Home, LogOut, Menu, Settings, ShieldCheck, Target, UserCircle, Users, X } from "lucide-react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { BellItem, NotificationBell } from "@/components/shared/shell/NotificationBell";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { useDismiss } from "@/components/shared/shell/useDismiss";
import { useMathAuthorization } from "@/components/teacher/MathAuthorizationNotice";
import { useAuth } from "@/lib/auth/auth-context";
import { getData } from "@/lib/api/get-data";

/**
 * Teacher and administrator layout (layout only): one navy bar with the whole menu on a computer, and a menu button on a
 * smaller screen. The bell lists the learners that the teacher's own dashboard marks as needing support.
 */

type Icon = React.ComponentType<{ className?: string }>;
interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: Icon;
  /** Other addresses that belong to this item. */
  also?: string[];
  /** Only this exact address (not the pages below it). */
  exact?: boolean;
  /** The bar shows the icon beside the label; the phone menu always does. */
  iconInBar?: boolean;
}

const NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", path: "/teacher", exact: true, icon: Home, iconInBar: true },
  { id: "students", label: "Students", path: "/teacher/students", icon: Users },
  { id: "classes", label: "Classes", path: "/teacher/classes", icon: GraduationCap },
  { id: "lessons", label: "Lessons", path: "/teacher/lessons", also: ["/teacher/curriculum"], icon: BookOpen },
  { id: "practice", label: "Practice Sets", path: "/teacher/practice-sets", also: ["/teacher/practice", "/teacher/question-bank", "/teacher/questions"], icon: Target },
  { id: "assessments", label: "Assessments", path: "/teacher/assessments", icon: ClipboardCheck },
  { id: "research", label: "Research Analytics", path: "/teacher/research", icon: ChartNoAxesColumn },
];
const AI_SETTINGS: NavItem = { id: "ai", label: "AI Settings", path: "/teacher/ai-settings", icon: Settings, iconInBar: true };
const ADMIN: NavItem = { id: "admin", label: "Admin", path: "/admin", icon: ShieldCheck, iconInBar: true };

const isActive = (item: NavItem, path: string) =>
  item.exact ? path === item.path || path === `${item.path}/` : [item.path, ...(item.also ?? [])].some((p) => path === p || path.startsWith(`${p}/`));

/** The signed-in person in a box: initials, name and role. Opens the account menu. */
function StaffBadge({ name, detail, verified, small, tight, onAccount, onSignOut }: { name: string; detail: string; verified: boolean; small?: boolean; tight?: boolean; onAccount: () => void; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, () => setOpen(false));
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu: ${name}, ${detail}`}
        className={small ? "p-1 rounded-lg hover:bg-white/10" : "flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.07] hover:bg-white/[0.12] px-2.5 min-[1600px]:pl-3.5 min-[1600px]:pr-5 py-1.5 min-[1600px]:py-2.5 text-left"}
      >
        <span className={`relative rounded-full bg-[#D3DFF5] text-tuklas-topbar flex items-center justify-center font-bold shrink-0 ${small ? "w-8 h-8 text-xs" : "w-9 h-9 text-[13px] min-[1600px]:w-[38px] min-[1600px]:h-[38px] min-[1600px]:text-[15px]"}`}>
          {initialsOf(name.replace(/\s*\(.*\)\s*$/, ""))}
          {verified && (
            <span aria-hidden="true" className="absolute -bottom-0.5 -right-1 w-4 h-4 rounded-full bg-[#22A055] text-white flex items-center justify-center ring-2 ring-tuklas-topbar"><Check className="w-2.5 h-2.5" strokeWidth={4} /></span>
          )}
        </span>
        {!small && (
          <span className={`leading-tight min-w-0 ${tight ? "max-[1659px]:hidden" : ""}`}>
            <span className="block text-[13px] min-[1440px]:text-sm min-[1600px]:text-[15.5px] font-semibold text-white truncate max-w-[116px] min-[1440px]:max-w-[170px]">{name}</span>
            <span className="block mt-0.5 text-xs min-[1600px]:text-[13.5px] text-blue-100/80 truncate max-w-[116px] min-[1440px]:max-w-[170px]">{detail}</span>
          </span>
        )}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-50">
          <p className="px-3 pt-2 pb-2.5 mb-1 border-b border-slate-100 leading-snug">
            <span className="block text-sm font-bold text-tuklas-topbar break-words">{name}</span>
            <span className="block text-xs text-slate-500">{detail}</span>
          </p>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onAccount(); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 text-left"><UserCircle className="w-4 h-4 text-tuklas-primary" />My Account</button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onSignOut(); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 text-left"><LogOut className="w-4 h-4" />Sign Out</button>
        </div>
      )}
    </div>
  );
}

export function StaffShell({ children, currentPath, onNavigate, footer }: { children: ReactNode; currentPath: string; onNavigate?: (path: string) => void; footer?: ReactNode }) {
  const { user, logout } = useAuth();
  const auth = useMathAuthorization();
  const [menuOpen, setMenuOpen] = useState(false);
  const [support, setSupport] = useState<Array<{ studentId: string; studentName: string; classroomName?: string; skillTitle?: string }>>([]);
  const isAdmin = user?.role === "ADMIN";
  const go = (path: string) => { setMenuOpen(false); if (onNavigate) onNavigate(path); else window.location.pathname = path; };

  useEffect(() => {
    let live = true;
    getData<any>("/api/teacher/dashboard").then((d) => { if (live) setSupport(d?.needsAttention ?? []); });
    return () => { live = false; };
  }, []);

  const bellItems: BellItem[] = support.map((s) => ({
    id: s.studentId,
    title: s.studentName,
    detail: [s.classroomName, s.skillTitle && `Needs help with ${s.skillTitle}`].filter(Boolean).join(" • ") || "May need support",
    onOpen: () => go(`/teacher/students/${s.studentId}`),
  }));
  const detail = isAdmin ? "Administrator" : auth.canAuthorMathematics ? "Verified Math Teacher" : "Mathematics Teacher";
  const main = isAdmin ? [ADMIN, ...NAV] : NAV;

  const link = (item: NavItem, place: "bar" | "menu") => {
    const active = isActive(item, currentPath);
    const Icon = item.icon;
    return (
      <a
        key={item.id}
        href={item.path}
        onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(item.path); }}
        aria-current={active ? "page" : undefined}
        className={place === "bar"
          ? `flex items-center gap-2 h-9 px-2 min-[1360px]:px-2.5 rounded-lg whitespace-nowrap text-[13px] min-[1360px]:text-sm transition-colors ${isAdmin ? "" : "min-[1600px]:px-3 min-[1600px]:text-base"} ${active ? "bg-tuklas-primary text-white font-semibold" : "text-blue-50/90 font-medium hover:bg-white/10 hover:text-white"}`
          : `flex items-center gap-3.5 px-4 h-[46px] rounded-xl text-[15px] ${active ? "bg-tuklas-primary text-white font-semibold" : "text-blue-50/90 font-medium hover:bg-white/10 hover:text-white"}`}
      >
        {(place === "menu" || item.iconInBar) && <Icon className={place === "menu" ? "w-5 h-5 shrink-0" : "w-4 h-4 min-[1600px]:w-[18px] min-[1600px]:h-[18px] shrink-0"} />}
        {item.label}
      </a>
    );
  };
  const portal = `${isAdmin ? "Administrator" : "Teacher"} Portal • Grade 7`;

  return (
    <div className="min-h-screen flex flex-col bg-tuklas-canvas text-slate-900">
      <header className="sticky top-0 z-40 bg-tuklas-topbar">
        {/* Computer */}
        <div className="hidden xl:flex items-center gap-4 min-[1600px]:gap-8 h-[72px] min-[1600px]:h-[86px] px-7 max-w-[1676px] mx-auto">
          <a href="/" onClick={(e) => { e.preventDefault(); go("/"); }} aria-label="Tuklas home" className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"><TuklasLogo variant="horizontal" size="lg" subtitle={portal} /></a>
          <nav aria-label="Teacher pages" className={`flex items-center gap-0.5 min-[1440px]:gap-1 ${isAdmin ? "" : "min-[1600px]:gap-2.5"}`}>{main.map((i) => link(i, "bar"))}</nav>
          <div className="ml-auto flex items-center gap-1.5 min-[1440px]:gap-3 min-[1600px]:gap-5">
            {link(AI_SETTINGS, "bar")}
            <NotificationBell items={bellItems} tone="dark" heading="Learners who may need support" emptyText="No learner is marked as needing support right now." />
            <StaffBadge tight={isAdmin} name={user?.name ?? ""} detail={detail} verified={!isAdmin && auth.canAuthorMathematics} onAccount={() => go("/account")} onSignOut={() => logout()} />
          </div>
        </div>
        {/* Phone and tablet */}
        <div className="xl:hidden flex items-center gap-1.5 h-14 px-2.5 sm:px-4">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="p-2 rounded-lg text-white hover:bg-white/10"><Menu className="w-5 h-5" /></button>
          <a href="/" onClick={(e) => { e.preventDefault(); go("/"); }} aria-label="Tuklas home"><TuklasLogo variant="horizontal" subtitle="" /></a>
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell items={bellItems} tone="dark" heading="Learners who may need support" emptyText="No learner is marked as needing support right now." />
            <StaffBadge small name={user?.name ?? ""} detail={detail} verified={!isAdmin && auth.canAuthorMathematics} onAccount={() => go("/account")} onSignOut={() => logout()} />
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="xl:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/50" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-tuklas-sidebar flex flex-col">
            <div className="flex items-center justify-between p-4">
              <TuklasLogo variant="horizontal" subtitle={portal} />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="p-2 text-white rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <nav aria-label="Menu pages" className="px-3 space-y-1 flex-1 overflow-y-auto">{[...main, AI_SETTINGS].map((i) => link(i, "menu"))}</nav>
            <div className="p-3 border-t border-white/10 space-y-1">
              <p className="px-3 pb-1 text-xs text-blue-200/80 truncate">{user?.name} • {detail}</p>
              <button type="button" onClick={() => go("/account")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-50 hover:bg-white/10"><UserCircle className="w-4 h-4" />My Account</button>
              <button type="button" onClick={() => logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-200 hover:text-red-200 hover:bg-white/10"><LogOut className="w-4 h-4" />Sign Out</button>
            </div>
          </div>
        </div>
      )}

      <main id="main-content" className="flex-1">{children}</main>
      {footer}
    </div>
  );
}
