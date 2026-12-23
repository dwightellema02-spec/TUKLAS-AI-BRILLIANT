import React from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { HomeSections } from "@/components/home/HomeSections";
import { AdaptiveLoopStrip } from "@/components/shared/AdaptiveLoop";
import { useAuth } from "@/lib/auth/auth-context";
import { useHomeText } from "@/lib/i18n/home-lang";
import { ArrowRight, Check } from "lucide-react";

export interface LandingPageProps {
  onNavigate?: (path: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { user } = useAuth();
  const text = useHomeText();
  const handleNav = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.pathname = path;
    }
  };

  // Opens the privacy notice, at one of its parts when asked.
  const openPrivacy = (part: string) => {
    handleNav("/privacy");
    if (!part) return;
    const started = Date.now();
    const find = () => {
      const el = document.getElementById(`privacy-${part}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (Date.now() - started < 4000) window.setTimeout(find, 100);
    };
    window.setTimeout(find, 100);
  };

  const openDashboard = () => handleNav(user?.role === "TEACHER" ? "/teacher" : user?.role === "ADMIN" ? "/admin" : "/student");

  return (
    <div className="flex flex-col">
      {/* HERO: message and picture on the left, sign-in on the right */}
      <section className="bg-gradient-to-br from-white via-[#F7FAFF] to-[#E6EDFC]">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] gap-8 lg:gap-9">
            <div className="flex flex-col">
              <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-tuklas-badge-amber-bg text-[13px] sm:text-[15px] font-semibold">
                <span className="text-[#8A5A0B]">{text.hero.aligned}&nbsp;•&nbsp;</span>
                <span className="text-[#1E3A7B]">{text.hero.subject}</span>
              </span>
              <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold text-tuklas-topbar tracking-tight leading-[1.1]">{text.hero.title}</h1>
              <p className="mt-2.5 text-xl sm:text-2xl font-bold text-tuklas-topbar tracking-tight">{text.hero.subtitle}</p>
              <p className="mt-3 text-[15px] sm:text-[17px] text-slate-800 leading-snug max-w-[600px]">{text.hero.body}</p>

              <div className="mt-6 relative rounded-2xl overflow-hidden shadow-card lg:flex-1 lg:min-h-[348px] lg:max-h-[480px]">
                <picture>
                  <source media="(min-width: 640px)" srcSet="/images/hero-students-home-full.webp" />
                  <img src="/images/hero-students-home.webp" alt={text.hero.pictureAlt} className="w-full h-56 sm:h-auto lg:absolute lg:inset-0 lg:h-full object-cover object-center" />
                </picture>
                <div className="hidden sm:flex flex-col absolute left-2 right-2 bottom-2 min-h-[calc(26%-0.5rem)] lg:min-h-[calc(23%-0.5rem)]">
                  <AdaptiveLoopStrip title={text.loop.title} steps={text.loop.steps} />
                </div>
              </div>
              <div className="sm:hidden mt-3">
                <AdaptiveLoopStrip title={text.loop.title} steps={text.loop.steps} />
              </div>

              <ul className="mt-4 grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3">
                {text.hero.checks.map((c) => (
                  <li key={c} className="flex items-start gap-1.5 bg-white/70 rounded-xl border-[1.5px] border-[#C9D3E8] px-2.5 py-2 text-[13px] xl:text-xs xl:tracking-tight leading-snug font-semibold text-slate-900">
                    <Check aria-hidden="true" className="w-4 h-4 mt-0.5 text-mastery-mastered shrink-0" strokeWidth={2.6} />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4" id="sign-in">
              {user ? (
                <div className="bg-white rounded-2xl border border-[#C9D3E8] shadow-[0_10px_30px_-12px_rgba(13,28,51,0.25)] p-6 space-y-3">
                  <h2 className="text-2xl font-bold text-tuklas-topbar">{text.auth.welcomeBack}, {user.name}!</h2>
                  <p className="text-sm text-slate-600">{text.auth.signedIn}</p>
                  <button
                    type="button"
                    onClick={openDashboard}
                    className="w-full h-11 rounded-lg bg-tuklas-primary hover:bg-tuklas-primary-hover text-white font-semibold flex items-center justify-center gap-2"
                  >
                    {text.nav.dashboard}
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <AuthModal inline isOpen onClose={() => {}} />
              )}

              <div className="bg-white/80 rounded-2xl border border-[#C9D3E8] px-5 py-4">
                <h2 className="text-[15px] sm:text-base font-bold text-tuklas-topbar flex items-center gap-2">
                  <span aria-hidden="true">🔒</span>
                  {text.privacy.title}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-snug text-slate-700">{text.privacy.body}</p>
                <p className="mt-2 text-[13.5px] text-tuklas-primary">
                  {([["", text.privacy.read], ["minors", text.privacy.guardian], ["rights", text.privacy.rights]] as const).map(([part, label], i) => (
                    <React.Fragment key={label}>
                      {i > 0 && <span aria-hidden="true"> • </span>}
                      <button type="button" onClick={() => openPrivacy(part)} className="hover:underline font-medium">{label}</button>
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-3 border-t border-[#C9D3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13px] text-slate-600">
            <p><strong className="font-semibold text-slate-700">{text.foot.stackLabel}</strong> {text.foot.stack}</p>
            <p>{text.foot.study}</p>
          </div>
        </div>
      </section>

      <HomeSections text={text} signedIn={!!user} onDashboard={openDashboard} onPrivacy={() => openPrivacy("")} />
    </div>
  );
}
