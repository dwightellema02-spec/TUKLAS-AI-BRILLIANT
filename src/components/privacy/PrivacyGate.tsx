import React, { useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { PrivacyNoticeView } from "./PrivacyNoticeView";

/**
 * Shown over everything, for a signed-in person who has not accepted the current privacy notice, when the server enforces acceptance
 * (production). The server refuses every other request until it is accepted, so this is not just a courtesy.
 */
export function PrivacyGate() {
  const { user, privacy, acceptPrivacy, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!user || !privacy?.required || !privacy.needsAcceptance) return null;
  const accept = async () => {
    setBusy(true); setError(null);
    const ok = await acceptPrivacy();
    if (!ok) setError("That did not work. Please try again.");
    setBusy(false);
  };
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="privacy-gate-title" data-testid="privacy-gate" className="fixed inset-0 z-[100] bg-slate-900/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl shadow-2xl">
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#E8EEFB]">
          <h2 id="privacy-gate-title" className="text-lg font-bold text-tuklas-topbar leading-snug">Before you start: how your information is used</h2>
          <p className="text-sm text-slate-600 mt-1">Please read this and accept it to continue.</p>
        </div>
        <div className="px-5 sm:px-6 py-5 overflow-y-auto"><PrivacyNoticeView compact /></div>
        <div className="px-5 sm:px-6 py-4 border-t border-[#E8EEFB] flex flex-col sm:flex-row gap-2.5 sm:justify-end">
          {error && <p role="alert" className="text-sm text-[#B42318] sm:mr-auto self-center">{error}</p>}
          <button type="button" onClick={logout} className={btnOutline}>Sign out</button>
          <button type="button" onClick={accept} disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "I have read this and accept"}</button>
        </div>
      </div>
    </div>
  );
}
