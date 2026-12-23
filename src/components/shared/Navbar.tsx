import React, { useState } from "react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { AuthModal } from "@/components/auth/AuthModal";
import {
  Menu,
  X,
  ArrowRight,
  GraduationCap,
  Users,
  Shield,
  LogOut,
  LogIn,
  Database,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export interface NavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export function Navbar({ currentPath = "/", onNavigate }: NavbarProps) {
  const { user, logout, dbStatus } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(href);
    } else {
      window.location.pathname = href;
    }
  };

  // On the home page the sign-in form is already on the page, so "Sign In" goes there instead of opening a second form.
  const openSignIn = () => {
    const inline = currentPath === "/" ? document.querySelector<HTMLElement>('[data-testid="inline-auth"]') : null;
    if (inline) {
      setMobileMenuOpen(false);
      inline.scrollIntoView({ behavior: "smooth", block: "center" });
      inline.querySelector<HTMLInputElement>('input[type="email"]')?.focus({ preventScroll: true });
      return;
    }
    setAuthModalOpen(true);
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case "STUDENT":
        return <GraduationCap className="w-3.5 h-3.5 text-blue-200" />;
      case "TEACHER":
        return <Users className="w-3.5 h-3.5 text-teal-200" />;
      case "ADMIN":
        return <Shield className="w-3.5 h-3.5 text-purple-200" />;
      default:
        return null;
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-tuklas-topbar border-b border-white/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & DB Badge */}
            <div className="flex items-center gap-3">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, "/")}
                className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg p-1"
                aria-label="Tuklas AI Homepage"
              >
                <TuklasLogo variant="horizontal" subtitle={currentPath.startsWith("/teacher") ? "Teacher Portal • Grade 7" : currentPath.startsWith("/admin") ? "Administrator • Grade 7" : "Learn • Practice • Excel"} />
              </a>

              {/* Database Connection Indicator */}
              <div
                title={dbStatus?.details || "Checking database..."}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-white/5 border-white/15 text-blue-100 cursor-help"
              >
                <Database className="w-3 h-3 text-blue-200" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {dbStatus?.provider === "neon-postgresql" ? "Database connected" : "Demo data (not saved)"}
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav
              className="hidden md:flex items-center gap-1 lg:gap-2"
              aria-label="Main Navigation"
            >
              {siteConfig.mainNav.map((item) => {
                const isActive = currentPath === item.href;
                return (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-tuklas-primary font-semibold"
                        : "text-blue-100 hover:text-white hover:bg-white/10"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="flex items-center gap-1.5">
                      {item.title}
                      {item.badge && (
                        <span className="text-[10px] px-1.5 py-0.2 bg-white/15 text-blue-50 rounded-full font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </span>
                  </a>
                );
              })}
            </nav>

            {/* User Profile / Auth Actions */}
            <div className="hidden sm:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-xl px-3 py-1.5">
                  <div className="flex items-center gap-1.5">
                    {getRoleIcon()}
                    <a
                      href="/account"
                      onClick={(e) => handleLinkClick(e, "/account")}
                      title="My account"
                      className="text-xs font-semibold text-white max-w-[120px] truncate hover:underline"
                    >
                      {user.name}
                    </a>
                  </div>
                  <Badge variant="secondary" className="text-[10px] py-0">
                    {user.role}
                  </Badge>
                  <button
                    onClick={() => logout()}
                    title="Sign Out"
                    className="text-blue-200 hover:text-red-300 p-1 rounded-md transition-colors"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={openSignIn}
                    className="gap-1.5 text-white border border-white/40 hover:bg-white/10 hover:text-white"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => (onNavigate ? onNavigate("/student") : (window.location.pathname = "/student"))}
                    className="gap-1.5 bg-tuklas-primary hover:bg-tuklas-primary-hover"
                  >
                    <span>Start Learning</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              {!user && (
                <Button variant="primary" size="sm" onClick={openSignIn}className="gap-1.5">
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top-2">
            {user ? (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <a href="/account" onClick={(e) => handleLinkClick(e, "/account")} className="text-xs font-semibold text-slate-900 hover:underline">{user.name}</a>
                  <p className="text-[11px] text-slate-500">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {user.role}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => logout()}>
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  setMobileMenuOpen(false);
                  openSignIn();
                }}
                className="gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Switch Account</span>
              </Button>
            )}

            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              {siteConfig.mainNav.map((item) => (
                <a
                  key={item.title}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="px-3 py-2 text-sm font-medium rounded-lg text-slate-700 hover:text-blue-600 hover:bg-slate-50 flex items-center justify-between"
                >
                  <span>{item.title}</span>
                  {item.badge && (
                    <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
