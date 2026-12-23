import React, { ReactNode } from "react";
import { Loader2, RotateCcw } from "lucide-react";

/** Shown in place of a page while it loads, when it could not load, or when there is nothing to show. */
export function PageState({ loading = false, icon, title, text, onRetry, action }: { loading?: boolean; icon?: ReactNode; title: string; text?: string; onRetry?: () => void; action?: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-220px)] flex items-center justify-center px-4 py-14">
      <div role="status" className="max-w-md w-full bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-6 py-8 text-center">
        <span aria-hidden="true" className="mx-auto mb-3 w-12 h-12 rounded-full bg-[#E7EEFD] text-tuklas-primary flex items-center justify-center [&>svg]:w-6 [&>svg]:h-6">
          {loading ? <Loader2 className="animate-spin" /> : (icon ?? <RotateCcw />)}
        </span>
        <p className="text-base font-bold text-tuklas-topbar">{title}</p>
        {text && <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{text}</p>}
        {!loading && (action || onRetry) && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {action}
            {onRetry && <button type="button" onClick={onRetry} className="h-11 px-5 rounded-lg bg-tuklas-primary hover:bg-tuklas-primary-hover text-white text-sm font-semibold">Try again</button>}
          </div>
        )}
      </div>
    </div>
  );
}
