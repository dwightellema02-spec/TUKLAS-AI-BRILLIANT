import React, { ReactNode, useState } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { UserRole } from "@/types";

/** Shown in place of a page that needs another account (or any account): who it is for and how to get in. */
export function AccessCard({ title, text, signIn, role, restricted = false, action, onHome }: { title: string; text: ReactNode; signIn?: string; role?: UserRole; restricted?: boolean; action?: ReactNode; onHome?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-[calc(100vh-220px)] flex items-center justify-center px-4 py-14">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#D9E2F5] shadow-card px-6 sm:px-8 py-8 text-center">
        <span aria-hidden="true" className={`mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center [&>svg]:w-7 [&>svg]:h-7 ${restricted ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#E7EEFD] text-tuklas-primary"}`}>{restricted ? <ShieldAlert /> : <Lock />}</span>
        <h1 className="text-xl font-bold text-tuklas-topbar">{title}</h1>
        <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{text}</p>
        <div className="mt-6 space-y-2.5">
          {action}
          {signIn && <button type="button" onClick={() => setOpen(true)} className={`${btnPrimary} w-full`}>{signIn}</button>}
          {onHome && <button type="button" onClick={onHome} className={`${btnOutline} w-full`}>Return to Home</button>}
        </div>
      </div>
      <AuthModal isOpen={open} onClose={() => setOpen(false)} defaultRole={role} />
    </div>
  );
}
