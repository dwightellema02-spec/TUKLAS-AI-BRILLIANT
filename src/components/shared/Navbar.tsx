import React, { useState } from "react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { useAuth } from "@/lib/auth/auth-context";
import { AuthModal, AUTH_TAB_EVENT } from "@/components/auth/AuthModal";
import { setHomeLang, useHomeLang, useHomeText, homeTextEn } from "@/lib/i18n/home-lang";
import { Menu, X, LogOut } from "lucide-react";

export interface NavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

type NavKey = "home" | "about" | "features" | "how" | "matatag" | "privacy";

/** Home page menu: a page, or a section of the home page. */
const NAV: Array<{ key: NavKey; path: string; section?: string }> = [
  { key: "home", path: "/" },
  { key: "about", path: "/", section: "about" },
  { key: "features", path: "/", section: "features" },
  { key: "how", path: "/", section: "how-it-works" },
  { key: "matatag", path: "/", section: "curriculum" },
  { key: "privacy", path: "/privacy" },
];

const dashboardOf = (role?: string) => (role === "TEACHER" ? "/teacher" : role === "ADMIN" ? "/admin" : "/student");

/** Top bar of the public pages (home, privacy notice, and any page opened before signing in). */
export function Navbar({ currentPath = "/", onNavigate }: NavbarProps) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [modalRegister, setModalRegister] = useState(false);
  const lang = useHomeLang();
  const homeText = useHomeText();
  const onHome = currentPath === "/";
  const text = (onHome ? homeText : homeTextEn).nav; // only the home page is translated

  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));

  // Scroll to a section, waiting for the home page to appear when coming from another page.
  const scrollToSection = (id: string) => {
    const started = Date.now();
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (Date.now() - started < 3000) window.setTimeout(tryScroll, 100);
    };
    tryScroll();
  };

  const openItem = (e: React.MouseEvent, item: (typeof NAV)[number]) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (currentPath !== item.path) go(item.path);
    if (item.section) scrollToSection(item.section);
    else if (currentPath === item.path) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // On the home page the form is already on the page, so the buttons go there instead of opening a second form.
  const openAuth = (register: boolean) => {
    setMobileMenuOpen(false);
    const inline = onHome ? document.querySelector<HTMLElement>('[data-testid="inline-auth"]') : null;
    if (inline) {
      window.dispatchEvent(new CustomEvent(AUTH_TAB_EVENT, { detail: register ? "register" : "signin" }));
      inline.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => inline.querySelector<HTMLInputElement>(register ? 'input[type="text"]' : 'input[type="email"]')?.focus({ preventScroll: true }), 50);
      return;
    }
    setModalRegister(register);
    setAuthModalOpen(true);
  };

  const languageSwitch = (
    <div className="flex items-center gap-1 text-sm" role="group" aria-label="Language of the home page">
      <button type="button" onClick={() => setHomeLang("fil")} aria-pressed={lang === "fil"} aria-label="Filipino" className={`px-0.5 ${lang === "fil" ? "text-white font-semibold" : "text-blue-200/70 hover:text-white"}`}>
        PH
      </button>
      <span aria-hidden="true" className="text-blue-200/50">/</span>
      <button type="button" onClick={() => setHomeLang("en")} aria-pressed={lang === "en"} aria-label="English" className={`px-0.5 ${lang === "en" ? "text-white font-semibold" : "text-blue-200/70 hover:text-white"}`}>
        EN
      </button>
    </div>
  );

  const accountChip = user && (
    <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl pl-3 pr-1.5 py-1.5">
      <a href="/account" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); go("/account"); }} title="My account" className="text-xs font-semibold text-white max-w-[150px] truncate hover:underline">
        {user.name}
      </a>
      <button type="button" onClick={() => logout()} title="Sign Out" aria-label="Sign out" className="text-blue-200 hover:text-red-300 p-1 rounded-md transition-colors">
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-tuklas-topbar">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4">
            <a href="/" onClick={(e) => openItem(e, NAV[0])} className="shrink-0 rounded-lg" aria-label="Tuklas AI Homepage">
              <TuklasLogo variant="horizontal" size="lg" />
            </a>

            <nav className="hidden xl:flex items-center gap-4 min-[1400px]:gap-5 text-sm min-[1400px]:text-[15px]" aria-label="Main Navigation">
              {NAV.map((item) => {
                const active = !item.section && currentPath === item.path;
                return (
                  <a
                    key={item.key}
                    href={item.path}
                    onClick={(e) => openItem(e, item)}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap transition-colors ${active ? "text-white font-semibold" : "text-blue-50/90 font-medium hover:text-white"}`}
                  >
                    {text[item.key]}
                  </a>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-4 shrink-0">
              {onHome && languageSwitch}
              {user ? (
                <>
                  <button type="button" onClick={() => go(dashboardOf(user.role))} className="h-9 px-4 rounded-lg bg-tuklas-primary hover:bg-[#2359BE] text-white text-sm font-semibold">
                    {text.dashboard}
                  </button>
                  {accountChip}
                </>
              ) : (
                <>
                  <button type="button" onClick={() => openAuth(true)} className="h-9 px-4 rounded-lg border-[1.5px] border-white/70 text-white text-sm font-medium hover:bg-white/10 whitespace-nowrap">
                    {text.register}
                  </button>
                  <button type="button" onClick={() => openAuth(false)} className="h-9 px-4 rounded-lg bg-tuklas-primary hover:bg-[#2359BE] text-white text-sm font-semibold whitespace-nowrap">
                    {text.signIn}
                  </button>
                </>
              )}
              <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="xl:hidden p-2 rounded-lg text-white hover:bg-white/10">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* Phone */}
            <div className="flex md:hidden items-center gap-2">
              {!user && (
                <button type="button" onClick={() => openAuth(false)} className="h-9 px-3.5 rounded-lg bg-tuklas-primary text-white text-sm font-semibold">
                  {text.signIn}
                </button>
              )}
              <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="p-2 rounded-lg text-white hover:bg-white/10">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="xl:hidden bg-tuklas-sidebar border-t border-white/10 px-4 sm:px-6 pt-3 pb-5 space-y-3 shadow-lg">
            <nav className="flex flex-col" aria-label="Mobile Navigation">
              {NAV.map((item) => (
                <a key={item.key} href={item.path} onClick={(e) => openItem(e, item)} className="px-3 py-2.5 text-sm font-medium rounded-lg text-blue-50 hover:bg-white/10">
                  {text[item.key]}
                </a>
              ))}
            </nav>
            <div className="md:hidden pt-3 border-t border-white/10 space-y-3 px-1">
              {onHome && languageSwitch}
              {user ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => { setMobileMenuOpen(false); go(dashboardOf(user.role)); }} className="h-9 px-4 rounded-lg bg-tuklas-primary text-white text-sm font-semibold">
                    {text.dashboard}
                  </button>
                  {accountChip}
                </div>
              ) : (
                <button type="button" onClick={() => openAuth(true)} className="h-10 w-full rounded-lg border-[1.5px] border-white/70 text-white text-sm font-medium">
                  {text.register}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} startWithRegister={modalRegister} />
    </>
  );
}
