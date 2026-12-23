import React, { ReactNode } from "react";

/** One part of the home page: a small label, a heading, a sentence, and the content. The menu in the top bar scrolls to its id. */
export function Section({ id, badge, title, text, tone = "white", children }: {
  id: string;
  badge: string;
  title: string;
  text?: string;
  /** The background. "navy" turns the heading white. */
  tone?: "white" | "canvas" | "navy";
  children: ReactNode;
}) {
  const navy = tone === "navy";
  return (
    <section id={id} className={`scroll-mt-16 lg:scroll-mt-[72px] ${navy ? "bg-tuklas-topbar" : tone === "canvas" ? "bg-tuklas-canvas" : "bg-white"}`}>
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
        <div className="mb-6 lg:mb-8">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-[13px] font-semibold ${navy ? "bg-white/10 text-tuklas-gold" : "bg-tuklas-badge-amber-bg text-tuklas-badge-amber-text"}`}>{badge}</span>
          <h2 className={`mt-3 text-2xl sm:text-[28px] lg:text-[32px] font-bold tracking-tight leading-tight ${navy ? "text-white" : "text-tuklas-topbar"}`}>{title}</h2>
          {text && <p className={`mt-2 text-[15px] sm:text-base leading-relaxed max-w-3xl ${navy ? "text-blue-100" : "text-slate-700"}`}>{text}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
