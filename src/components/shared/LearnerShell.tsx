import React, { ReactNode, useEffect, useState } from "react";
import {
  Home,
  Users,
  Map,
  Play,
  ClipboardCheck,
  ChartNoAxesColumnIncreasing,
  Sparkles,
  LogOut,
  Menu,
  X,
  UserCircle,
  Search,
  Target,
  Award,
} from "lucide-react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { UserMenu } from "@/components/shared/shell/UserMenu";
import { NotificationBell, BellItem } from "@/components/shared/shell/NotificationBell";
import { SearchBox, SearchEntry } from "@/components/shared/shell/SearchBox";
import { PAGE_BAR_SLOT } from "@/components/shared/shell/PageBar";
import { useAuth } from "@/lib/auth/auth-context";
import { getData } from "@/lib/api/get-data";
import { openPageTutor, useIsTutorOff } from "@/lib/ai/open-tutor";
import { TutorRobot } from "@/components/ai/TutorRobot";

/**
 * Learner layout (layout only): navy sidebar and top bar on a computer; navy header, menu and a bottom tab bar on a phone.
 * The bell and the search box only read lists the learner can already open. "AI Tutor" opens the tutor of the page that
 * is showing; a page without one leads to the dashboard's tutor.
 */

type Icon = React.ComponentType<{ className?: string }>;
interface NavItem {
  id: string;
  label: string;
  /** Label and icon used in the phone's bottom tabs. */
  tab?: { label: string; icon: Icon };
  icon: Icon;
  path?: string;
  /** Paths (besides `path`) that belong to this item. */
  also?: string[];
}

const SolidHome: Icon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d="M12 2.2 1.9 10.9a1 1 0 0 0 .65 1.76H4V20a1.5 1.5 0 0 0 1.5 1.5h4V15h5v6.5h4A1.5 1.5 0 0 0 20 20v-7.34h1.45a1 1 0 0 0 .65-1.76z" /></svg>
);
const Bars: Icon = ({ className }) => <ChartNoAxesColumnIncreasing className={className} strokeWidth={4} />;

const NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: SolidHome, path: "/student", tab: { label: "Dashboard", icon: Home } },
  { id: "classes", label: "My Classes", icon: Users, path: "/student/classes" },
  { id: "path", label: "Learning Path", icon: Map, path: "/student/learning-path", also: ["/student/lessons"], tab: { label: "Learning Path", icon: Map } },
  { id: "practice", label: "Practice Sets", icon: Play, path: "/student/practice", also: ["/student/practice-history"], tab: { label: "Practice", icon: Target } },
  { id: "assessments", label: "Assessments", icon: ClipboardCheck, path: "/student/assessments", tab: { label: "Assessments", icon: ClipboardCheck } },
  { id: "progress", label: "My Progress", icon: Bars, path: "/student/mastery", tab: { label: "Mastery", icon: Award } },
  { id: "tutor", label: "AI Tutor", icon: Sparkles },
];
const TAB_ORDER = ["dashboard", "path", "practice", "progress", "assessments"];

const PAGES: SearchEntry[] = [
  { id: "classes", kind: "Page", title: "My Classes and assignments", path: "/student/classes" },
  { id: "path", kind: "Page", title: "Learning Path", path: "/student/learning-path" },
  { id: "practice", kind: "Page", title: "Practice Sets and practice history", path: "/student/practice" },
  { id: "assessments", kind: "Page", title: "Assessments", detail: "Pre-tests, post-tests and quizzes", path: "/student/assessments" },
  { id: "mastery", kind: "Page", title: "Skill Mastery Levels", detail: "My progress", path: "/student/mastery" },
  { id: "account", kind: "Page", title: "My Account", path: "/account" },
];

function isActive(item: NavItem, path: string) {
  if (!item.path) return false;
  if (item.path === "/student") return path === "/student" || path === "/student/";
  return [item.path, ...(item.also ?? [])].some((p) => path === p || path.startsWith(p + "/"));
}

async function loadSearch(): Promise<SearchEntry[]> {
  const [path, sets] = await Promise.all([getData("/api/student/learning-path"), getData("/api/practice-sets")]);
  const out: SearchEntry[] = [];
  const lockedLessons = new Set<string>();
  const skills = new globalThis.Map<string, SearchEntry>();
  for (const n of path?.learningPath ?? []) {
    const locked = n.state === "LOCKED";
    if (locked) lockedLessons.add(n.lessonId);
    out.push({ id: n.lessonId, kind: "Lesson", title: n.title, detail: locked ? "Locked for now" : n.description, path: locked ? "/student/learning-path" : `/student/lessons/${n.lessonId}` });
    for (const s of n.skills ?? []) if (!skills.has(s.id)) skills.set(s.id, { id: s.id, kind: "Skill", title: s.title, detail: n.title, path: `/student/mastery/${s.id}` });
  }
  for (const s of sets ?? []) {
    const locked = lockedLessons.has(s.lessonId);
    out.push({ id: s.id, kind: "Practice", title: s.title, detail: locked ? "Locked for now" : (s.description ?? undefined), path: locked ? "/student/practice" : `/student/practice/${s.id}` });
  }
  return [...out, ...skills.values(), ...PAGES];
}

const KIND: Record<string, string> = { PRE_TEST: "Pre-test", POST_TEST: "Post-test", DIAGNOSTIC: "Diagnostic", FORMATIVE: "Quiz", SUMMATIVE: "Test", PRACTICE: "Practice" };
const due = (d?: string | null) => (d ? `Due ${new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "");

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
  const tutorOff = useIsTutorOff();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [waiting, setWaiting] = useState<Array<Omit<BellItem, "onOpen"> & { path: string }>>([]);

  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));
  const onDashboard = currentPath === "/student" || currentPath === "/student/";
  const inActivity = /^\/student\/(lessons|practice)\/./.test(currentPath);

  // What is waiting for this learner: assessments not finished yet and class assignments not done yet.
  useEffect(() => {
    let live = true;
    (async () => {
      const [tests, tasks] = await Promise.all([getData("/api/student/assessments"), getData("/api/student/assignments")]);
      if (!live) return;
      setWaiting([
        ...(tests ?? []).filter((a: any) => a.progress !== "COMPLETED").map((a: any) => ({ id: `a-${a.id}`, title: a.title, detail: [KIND[a.type] ?? "Assessment", due(a.dueDate)].filter(Boolean).join(" • "), path: "/student/assessments" })),
        ...(tasks ?? []).filter((t: any) => t.state === "NOT_STARTED" || t.state === "IN_PROGRESS").map((t: any) => ({ id: `t-${t.id}`, title: t.title, detail: ["Assignment", t.classroomName, due(t.dueDate)].filter(Boolean).join(" • "), path: t.lessonId ? `/student/lessons/${t.lessonId}` : t.practiceSetId ? `/student/practice/${t.practiceSetId}` : "/student/classes" })),
      ]);
    })();
    return () => { live = false; };
  }, [currentPath]);

  useEffect(() => { setSearchOpen(false); }, [currentPath]);

  const openTutor = () => {
    if (openPageTutor()) return;
    go("/student");
    // The dashboard answers once it has loaded.
    let tries = 0;
    const timer = window.setInterval(() => { if (openPageTutor() || ++tries > 25) window.clearInterval(timer); }, 300);
  };
  const activate = (item: NavItem) => {
    setDrawerOpen(false);
    if (item.path) go(item.path);
    else openTutor();
  };

  const bellItems: BellItem[] = waiting.map(({ path, ...w }) => ({ ...w, onOpen: () => go(path) }));

  const navButton = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item, currentPath);
    const off = !item.path && tutorOff;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => activate(item)}
        disabled={off}
        aria-current={active ? "page" : undefined}
        className={`w-full flex items-center gap-4 px-5 h-[46px] [@media(min-height:900px)]:h-[54px] rounded-full text-[15px] transition-colors text-left ${
          active ? "bg-tuklas-nav-active text-white font-semibold shadow-nav-active" : off ? "text-blue-100/55 font-medium" : "text-blue-50/90 font-medium hover:bg-white/10 hover:text-white"
        }`}
      >
        <Icon className="w-[21px] h-[21px] shrink-0" />
        <span className="leading-tight">{item.label}{off && <span className="block text-xs font-normal">Not available in a test</span>}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-tuklas-canvas">
      {/* Computer: sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[225px] bg-tuklas-sidebar flex-col z-40" aria-label="Learner navigation">
        <div className="pt-6 pb-5 flex justify-center">
          <button type="button" onClick={() => go("/")} aria-label="Tuklas home" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300">
            <TuklasLogo variant="stacked" />
          </button>
        </div>
        <nav className="px-2.5 space-y-1 flex-1 min-h-0 overflow-y-auto" aria-label="Learner pages">{NAV.map(navButton)}</nav>
        <img src="/images/sidebar-school-bg.png" alt="Mathematics for a Brighter Future" className="w-full h-[301px] [@media(max-height:809px)]:h-[150px] object-cover object-bottom shrink-0" />
      </aside>

      <div className={`lg:pl-[225px] ${inActivity ? "pb-32" : "pb-20"} lg:pb-0`}>
        {/* Computer: top bar. A page may put its own title here (PageBar); if it does not, the search box is shown. On a phone only the page's title strip is shown. */}
        <div className="group/bar relative lg:sticky lg:top-0 z-30 flex items-center gap-6 px-4 lg:px-6 xl:px-7 lg:h-[84px] bg-white lg:border-b border-[#DCE3F3] has-[#learner-page-bar:empty]:border-transparent has-[#learner-page-bar:empty]:bg-tuklas-canvas/95 has-[#learner-page-bar:empty]:backdrop-blur max-lg:mt-14 max-lg:-mb-14">
          <div id={PAGE_BAR_SLOT} className="peer flex-1 min-w-0 py-3 lg:py-0 empty:hidden" />
          <div className="hidden lg:peer-empty:block flex-1 max-w-[572px]">
            <SearchBox placeholder="Search lessons, topics, or skills..." load={loadSearch} onNavigate={go} />
          </div>
          <div className="hidden lg:flex items-center gap-4 xl:gap-5 ml-auto">
            <NotificationBell items={bellItems} />
            <span aria-hidden="true" className="w-px h-8 bg-[#DCE3F3]" />
            <UserMenu onNavigate={go} detail="Grade 7" />
          </div>
        </div>

        {/* Phone: header */}
        <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-tuklas-topbar flex items-center gap-1 px-2.5">
          <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-expanded={drawerOpen} className="p-2 rounded-lg text-white hover:bg-white/10">
            <Menu className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => go("/")} aria-label="Tuklas home">
            <TuklasLogo variant="horizontal" subtitle="" />
          </button>
          <div className="ml-auto flex items-center gap-0.5">
            <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" aria-expanded={searchOpen} className="w-9 h-9 flex items-center justify-center rounded-full text-white hover:bg-white/10">
              <Search className="w-5 h-5" />
            </button>
            <NotificationBell items={bellItems} tone="dark" />
            <UserMenu onNavigate={go} tone="dark" small />
          </div>
        </header>
        {searchOpen && (
          <div className="lg:hidden fixed top-14 inset-x-0 z-40 bg-tuklas-topbar px-3 pb-3">
            <SearchBox placeholder="Search lessons, topics, or skills..." load={loadSearch} onNavigate={go} autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        )}

        {/* Content */}
        <main id="main-content" className="max-lg:pt-14">{children}</main>
        {footer}
      </div>

      {/* Phone: menu */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-tuklas-sidebar flex flex-col">
            <div className="flex items-center justify-between p-4">
              <TuklasLogo variant="horizontal" />
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="p-2 text-white rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="px-3 space-y-1 flex-1 overflow-y-auto" aria-label="Menu pages">{NAV.map(navButton)}</nav>
            <div className="p-3 border-t border-white/10 space-y-1">
              <p className="px-3 pb-1 text-xs text-blue-200/80 truncate">{user?.name} • Grade 7</p>
              <button type="button" onClick={() => { setDrawerOpen(false); go("/account"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-50 hover:bg-white/10">
                <UserCircle className="w-4 h-4" />
                <span>My Account</span>
              </button>
              <button type="button" onClick={() => logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-200 hover:text-red-200 hover:bg-white/10">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phone: bottom tabs */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 grid grid-cols-5" aria-label="Learner tabs">
        {TAB_ORDER.map((id) => {
          const item = NAV.find((n) => n.id === id)!;
          const Icon = item.tab!.icon;
          const active = isActive(item, currentPath);
          return (
            <button
              key={id}
              type="button"
              onClick={() => activate(item)}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 text-[11px] ${active ? "text-tuklas-primary font-semibold" : "text-slate-500 font-medium"}`}
            >
              {active && <span aria-hidden="true" className="absolute top-0 inset-x-0 h-[3px] bg-tuklas-primary" />}
              <Icon className="w-[22px] h-[22px]" />
              <span>{item.tab!.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Phone: tutor button on the dashboard, and a smaller one in a lesson or practice set */}
      {(onDashboard || inActivity) && (
        <button
          type="button"
          onClick={openTutor}
          className={`lg:hidden fixed right-3 bottom-[76px] z-30 flex items-center gap-2 bg-tuklas-primary text-white rounded-full shadow-lg ${onDashboard ? "pl-2.5 pr-4 py-1.5" : "pl-2.5 pr-3.5 py-1"}`}
        >
          <TutorRobot className={onDashboard ? "h-9 w-auto" : "h-8 w-auto"} />
          {onDashboard ? (
            <span className="text-left leading-tight">
              <span className="block text-[12.5px] font-semibold">Need Help? Ask Tuklas AI Tutor</span>
              <span className="block text-[11px] text-blue-100">Chat Now →</span>
            </span>
          ) : (
            <span className="text-[13px] font-semibold">Ask AI Tutor</span>
          )}
        </button>
      )}
    </div>
  );
}
