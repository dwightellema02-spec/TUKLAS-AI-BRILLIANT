import React from "react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";

export interface FooterProps {
  onNavigate?: (path: string) => void;
  /** One-line footer for the signed-in learner, teacher and admin layouts. */
  compact?: boolean;
}

/** Tells whether what you do is saved in the database, or only kept in memory for a demo. */
function StorageStatus() {
  const { dbStatus } = useAuth();
  if (!dbStatus) return null;
  const live = dbStatus.connected && dbStatus.provider !== "in-memory-sandbox"; // the demo store also reports "connected"
  return (
    <span className="inline-flex items-center gap-1.5" title={live ? "Your work is saved in the database." : "No database is connected. Anything you do here is lost when the server restarts."}>
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${live ? "bg-mastery-mastered" : "bg-amber-500"}`} />
      {live ? "Database connected" : "Demo data (not saved)"}
    </span>
  );
}

export function Footer({ onNavigate, compact = false }: FooterProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/")) {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(href);
      } else {
        window.location.pathname = href;
      }
    }
  };

  if (compact) {
    return (
      <footer className="mt-4 border-t border-slate-200/80 text-xs text-slate-500">
        <div className="max-w-[1528px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Tuklas AI • Grade 7 Mathematics • Version {siteConfig.version}</p>
          <div className="flex items-center gap-3">
            <StorageStatus />
            <a href="/privacy" onClick={(e) => handleLinkClick(e, "/privacy")} className="font-semibold text-tuklas-primary hover:underline">Privacy notice</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-tuklas-topbar text-blue-100/85">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-9 lg:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] gap-x-8 gap-y-8">
          <div className="max-lg:col-span-2">
            <TuklasLogo variant="horizontal" />
            <p className="mt-3 text-[15px] leading-relaxed max-w-sm">{siteConfig.description}</p>
          </div>
          {siteConfig.footerNav.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h2 className="text-[15px] font-semibold text-white">{section.title}</h2>
              <ul className="mt-2 text-[15px]">
                {section.items.map((item) => (
                  <li key={item.title}><a href={item.href} onClick={(e) => handleLinkClick(e, item.href)} className="inline-block py-1.5 hover:text-white hover:underline">{item.title}</a></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-x-8 gap-y-3 text-sm">
          <p>Pilot version. It has not been used with real learners yet. The AI tutor uses a built-in engine unless an AI service is connected.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0"><StorageStatus /><span>© {new Date().getFullYear()} Tuklas AI</span><span>Version {siteConfig.version}</span></p>
        </div>
      </div>
    </footer>
  );
}
