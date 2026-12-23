import React from "react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { Sparkles, ShieldCheck, BookOpen } from "lucide-react";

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
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-amber-500"}`} />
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
    <footer className="bg-tuklas-topbar text-slate-300">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <TuklasLogo variant="horizontal" />
            <p className="text-sm text-slate-400 leading-relaxed">
              {siteConfig.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Badge variant="outline" className="text-slate-300 border-slate-700 bg-slate-800/50">
                Grade 7 MATATAG
              </Badge>
              <Badge variant="info" className="text-teal-300 border-teal-800/60 bg-teal-950/40">
                Mathematics
              </Badge>
            </div>
          </div>

          {/* Nav Columns */}
          {siteConfig.footerNav.map((section) => (
            <div key={section.title} className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                {section.title}
              </h4>
              <ul className="space-y-2 text-sm">
                {section.items.map((item) => (
                  <li key={item.title}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className="text-slate-400 hover:text-white transition-colors duration-150 inline-flex items-center gap-1.5 py-1.5"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Phase Disclaimer & Compliance Banner */}
        <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Pilot build:</strong> not yet used with real students. The AI tutor runs on a built-in
              rule-based engine unless an external AI model is configured.
            </span>
          </div>
          <div className="flex items-center sm:justify-end gap-2 text-slate-400">
            <BookOpen className="w-4 h-4 text-teal-400 shrink-0" />
            <span>Aligned with the Department of Education (DepEd) MATATAG Curriculum Standards.</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} Tuklas AI. All educational rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Accessible & Student-Centered
            </span>
            <StorageStatus />
            <span>Version {siteConfig.version}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
