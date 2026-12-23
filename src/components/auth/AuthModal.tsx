import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { UserRole } from "@/types";
import { Button } from "@/components/ui/Button";
import { homeTextEn, useHomeText } from "@/lib/i18n/home-lang";
import { cleanClassCode, savePendingClassCode } from "@/lib/classroom/pending-class-code";
import { X, Lock, Mail, User, Shield, GraduationCap, Users, Eye, EyeOff, ArrowRight } from "lucide-react";

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  onSuccess?: () => void;
  /** Render the same form as a card in the page (home page) instead of a pop-up. */
  inline?: boolean;
  /** Open the pop-up on its "create account" side. */
  startWithRegister?: boolean;
}

/** Asks the form on the home page to show one of its tabs ("signin" or "register"). */
const AUTH_TAB_EVENT = "tuklas:auth-tab";

/** Brings the visitor to the form that is on the home page. False when this page has no such form. */
export function goToInlineAuth(register: boolean): boolean {
  const inline = document.querySelector<HTMLElement>('[data-testid="inline-auth"]');
  if (!inline) return false;
  window.dispatchEvent(new CustomEvent(AUTH_TAB_EVENT, { detail: register ? "register" : "signin" }));
  inline.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => inline.querySelector<HTMLInputElement>(register ? 'input[type="text"]' : 'input[type="email"]')?.focus({ preventScroll: true }), 50);
  return true;
}

// Only the email address is remembered, only when the box is ticked, and only on this device. Never the password.
const REMEMBER_KEY = "tuklas_remember_email";
const readRemembered = () => {
  try {
    return window.localStorage.getItem(REMEMBER_KEY) ?? "";
  } catch {
    return "";
  }
};
const saveRemembered = (email: string | null) => {
  try {
    if (email) window.localStorage.setItem(REMEMBER_KEY, email);
    else window.localStorage.removeItem(REMEMBER_KEY);
  } catch {
    /* storage unavailable */
  }
};

export function AuthModal({
  isOpen,
  onClose,
  defaultRole = "STUDENT",
  onSuccess,
  inline = false,
  startWithRegister = false,
}: AuthModalProps) {
  const { login, register, quickLoginAs } = useAuth();
  const homeText = useHomeText();
  const text = (inline ? homeText : homeTextEn).auth; // only the home page is translated
  const [isRegister, setIsRegister] = useState(startWithRegister);
  const [role, setRole] = useState<UserRole>(defaultRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => (inline ? readRemembered() : ""));
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(() => inline && readRemembered() !== "");
  const [showForgot, setShowForgot] = useState(false);
  const [classCode, setClassCode] = useState("");
  const [codeMessage, setCodeMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!inline) return;
    const onTab = (e: Event) => {
      setIsRegister((e as CustomEvent<string>).detail === "register");
      setError(null);
    };
    window.addEventListener(AUTH_TAB_EVENT, onTab);
    return () => window.removeEventListener(AUTH_TAB_EVENT, onTab);
  }, [inline]);

  // The pop-up stays mounted while closed, so it takes the side it was opened for each time it opens.
  useEffect(() => {
    if (!inline && isOpen) setIsRegister(startWithRegister);
  }, [inline, isOpen, startWithRegister]);

  if (!isOpen && !inline) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let loggedInRole: UserRole = "STUDENT";
      if (isRegister) {
        const res = await register(name, email, password, "STUDENT", acceptedPrivacy);
        if (!res.success) {
          setError(res.error || "Registration failed");
          return;
        }
        loggedInRole = res.user?.role || "STUDENT";
      } else {
        const res = await login(email, password);
        if (!res.success) {
          setError(res.error || "Login failed");
          return;
        }
        loggedInRole = res.user?.role || "STUDENT";
        if (inline) saveRemembered(remember ? email.trim() : null);
      }

      onClose();
      if (onSuccess) {
        onSuccess();
      } else if (typeof window !== "undefined") {
        const targetPath =
          loggedInRole === "TEACHER"
            ? "/teacher"
            : loggedInRole === "ADMIN"
            ? "/admin"
            : "/student";

        if (window.location.pathname === targetPath) {
          window.location.reload();
        } else {
          window.location.pathname = targetPath;
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuick = async (targetRole: UserRole) => {
    setError(null);
    setSubmitting(true);
    try {
      await quickLoginAs(targetRole);
      onClose();
      if (onSuccess) {
        onSuccess();
      } else if (typeof window !== "undefined") {
        const targetPath =
          targetRole === "TEACHER"
            ? "/teacher"
            : targetRole === "ADMIN"
            ? "/admin"
            : "/student";

        if (window.location.pathname === targetPath) {
          window.location.reload();
        } else {
          window.location.pathname = targetPath;
        }
      }
    } catch {
      setError("Quick sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  // The code is kept for this tab and filled in on the dashboard after signing in: joining needs an account.
  const handleClassCode = (e: React.FormEvent) => {
    e.preventDefault();
    const code = cleanClassCode(classCode);
    if (code.length !== 6) {
      setCodeMessage({ ok: false, text: text.codeShort });
      return;
    }
    savePendingClassCode(code);
    setClassCode(code);
    setCodeMessage({ ok: true, text: `${code} ${text.codeSaved}` });
    setRole("STUDENT");
    setIsRegister(true);
  };

  const showDevAccounts = import.meta.env.DEV || import.meta.env.MODE !== "production";
  const devAccounts = (
    <div className="grid grid-cols-3 gap-2">
      <Button variant="outline" size="sm" onClick={() => handleQuick("STUDENT")} disabled={submitting} className="text-xs py-1.5 gap-1">
        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
        <span>Student</span>
      </Button>
      <Button variant="outline" size="sm" onClick={() => handleQuick("TEACHER")} disabled={submitting} className="text-xs py-1.5 gap-1">
        <Users className="w-3.5 h-3.5 text-tuklas-primary" />
        <span>Teacher</span>
      </Button>
      <Button variant="outline" size="sm" onClick={() => handleQuick("ADMIN")} disabled={submitting} className="text-xs py-1.5 gap-1">
        <Shield className="w-3.5 h-3.5 text-slate-700" />
        <span>Admin</span>
      </Button>
    </div>
  );

  const errorBox = error && (
    <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
      {error}
    </div>
  );

  const privacyCheckbox = (
    <label className="flex items-start gap-2 text-xs text-slate-600 pt-1">
      <input type="checkbox" required checked={acceptedPrivacy} onChange={(e) => setAcceptedPrivacy(e.target.checked)} className="mt-0.5" data-testid="accept-privacy" />
      <span>
        {text.privacyA}{" "}
        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline text-tuklas-primary font-semibold">
          {text.privacyLink}
        </a>{" "}
        {text.privacyB}
      </span>
    </label>
  );

  // ------------------------------------------------------------------ the card on the home page
  if (inline) {
    const roles: Array<{ value: UserRole; icon: string; label: string }> = [
      { value: "STUDENT", icon: "👨‍🎓", label: text.learner },
      { value: "TEACHER", icon: "👩‍🏫", label: text.teacher },
      { value: "ADMIN", icon: "⚙️", label: text.admin },
    ];
    const staffRegister = isRegister && role !== "STUDENT";
    const field =
      "w-full h-10 lg:h-9 text-[15px] px-3 rounded-lg border-[1.5px] border-[#C9D3E8] bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-tuklas-primary focus:ring-2 focus:ring-blue-200";
    const label = "block text-sm font-semibold text-slate-800 mb-1.5 lg:mb-1";
    const tab = (active: boolean) =>
      `pb-2.5 text-[15px] transition-colors border-b-2 -mb-px ${
        active ? "border-tuklas-primary text-tuklas-primary font-semibold" : "border-transparent text-slate-500 font-medium hover:text-slate-800"
      }`;

    return (
      <div className="w-full bg-white rounded-2xl border border-[#C9D3E8] shadow-[0_10px_30px_-12px_rgba(13,28,51,0.25)] p-5 sm:p-6 lg:px-6 lg:py-5" data-testid="inline-auth">
        <h2 className="text-2xl min-[1400px]:text-[26px] font-bold text-tuklas-topbar tracking-tight">{text.welcome}</h2>

        <div className="mt-3 grid grid-cols-2 border-b border-slate-200" role="tablist">
          <button type="button" role="tab" aria-selected={!isRegister} onClick={() => { setIsRegister(false); setError(null); }} className={tab(!isRegister)}>
            {text.signInTab}
          </button>
          <button type="button" role="tab" aria-selected={isRegister} onClick={() => { setIsRegister(true); setError(null); }} className={tab(isRegister)}>
            {text.registerTab}
          </button>
        </div>

        <div role="radiogroup" aria-label={text.roleLabel} className="mt-4 grid grid-cols-[auto_1fr_auto] rounded-lg border-[1.5px] border-[#C9D3E8] divide-x-[1.5px] divide-[#C9D3E8] overflow-hidden">
          {roles.map((r) => (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={role === r.value}
              onClick={() => setRole(r.value)}
              className={`px-2 sm:px-2.5 py-2 text-[12.5px] sm:text-[13.5px] tracking-tight flex items-center justify-center gap-1.5 transition-colors ${
                role === r.value ? "bg-[#E9EEFA] text-tuklas-topbar font-semibold" : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span aria-hidden="true" className="text-base leading-none hidden sm:inline">{r.icon}</span>
              <span className="leading-tight sm:whitespace-nowrap">{r.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 lg:mt-3.5 space-y-4 lg:space-y-3">
          {errorBox}

          {staffRegister ? (
            <p className="p-3 rounded-lg bg-blue-50 border border-blue-100 text-sm text-slate-700">{text.staffRegister}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-3">
              {isRegister && (
                <div>
                  <label htmlFor="home-name" className={label}>{text.name}</label>
                  <input id="home-name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria Cruz" className={field} />
                  <p className="mt-1 text-xs text-slate-500">{text.studentOnly}</p>
                </div>
              )}

              <div>
                <label htmlFor="home-email" className={label}>{text.email}</label>
                <input id="home-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@school.edu.ph" className={field} />
              </div>

              <div>
                <label htmlFor="home-password" className={label}>{text.password}</label>
                <div className="relative">
                  <input
                    id="home-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${field} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? text.hidePassword : text.showPassword}
                    aria-pressed={showPassword}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-800 rounded-md"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {isRegister ? (
                privacyCheckbox
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <label className="flex items-center gap-2 text-slate-800">
                      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-tuklas-primary" />
                      <span>{text.remember}</span>
                    </label>
                    <button type="button" onClick={() => setShowForgot((v) => !v)} aria-expanded={showForgot} className="text-tuklas-primary font-medium hover:underline">
                      {text.forgot}
                    </button>
                  </div>
                  {showForgot && <p className="mt-2 p-2.5 rounded-lg bg-blue-50 border border-blue-100 text-xs text-slate-700 leading-relaxed">{text.forgotHelp}</p>}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || (isRegister && !acceptedPrivacy)}
                className="w-full h-11 lg:h-10 rounded-lg bg-tuklas-primary hover:bg-tuklas-primary-hover text-white text-base font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? text.working : isRegister ? text.submitRegister : text.submitSignIn}
                {!submitting && <ArrowRight aria-hidden="true" className="w-4 h-4" />}
              </button>
            </form>
          )}
        </div>

        <form onSubmit={handleClassCode} className="mt-4 pt-4 border-t border-slate-200">
          <label htmlFor="home-class-code" className={label}>{text.codeLabel}</label>
          <div className="flex gap-2.5">
            <input
              id="home-class-code"
              value={classCode}
              onChange={(e) => { setClassCode(e.target.value); setCodeMessage(null); }}
              maxLength={12}
              autoComplete="off"
              placeholder={text.codePlaceholder}
              className={`${field} ${classCode ? "uppercase tracking-widest font-mono" : ""}`}
            />
            <button type="submit" className="h-10 lg:h-9 px-4 shrink-0 rounded-lg border-[1.5px] border-tuklas-primary text-tuklas-primary text-[15px] font-semibold hover:bg-blue-50">
              {text.codeButton}
            </button>
          </div>
          {codeMessage && <p role="status" className={`mt-2 text-xs ${codeMessage.ok ? "text-[#166534]" : "text-red-600"}`}>{codeMessage.text}</p>}
        </form>

        {showDevAccounts && (
          <details className="mt-3 text-xs text-slate-500">
            <summary className="cursor-pointer select-none hover:text-slate-800">Test accounts (development only)</summary>
            <div className="mt-2">{devAccounts}</div>
          </details>
        )}
      </div>
    );
  }

  // ------------------------------------------------------------------ the pop-up used on every other page
  const popField = "w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500";
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md max-h-[94vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-tuklas-topbar">{isRegister ? "Create Tuklas AI Account" : "Sign In to Tuklas AI"}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Sign in with your school account</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100" aria-label="Close dialog">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorBox}

          {/* Quick Demo Switcher - Development Only */}
          {showDevAccounts && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Development test accounts (instant sign-in)</span>
              {devAccounts}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria Cruz" className={popField} />
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-800">
                  <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Creating Student Account (MATATAG Mathematics)</span>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@school.edu.ph" className={popField} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={popField} />
              </div>
            </div>

            {isRegister && privacyCheckbox}

            <Button variant="primary" fullWidth type="submit" disabled={submitting || (isRegister && !acceptedPrivacy)} className="mt-2">
              {submitting ? "Processing..." : isRegister ? "Create Account" : "Sign In"}
            </Button>
          </form>

          {/* Toggle Register / Login */}
          <div className="text-center pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
              }}
              className="text-xs text-tuklas-primary hover:underline font-medium"
            >
              {isRegister ? "Already have an account? Sign in here" : "Need a new account? Register here"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
