import React, { useRef, useState } from "react";
import { ChevronDown, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { useDismiss } from "@/components/shared/shell/useDismiss";

export function initialsOf(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

export interface UserMenuProps {
  onNavigate: (path: string) => void;
  /** "light" sits on the pale page, "dark" on a navy bar. */
  tone?: "light" | "dark";
  /** Second line under the name, for example "Grade 7". */
  detail?: React.ReactNode;
  /** Phone version: a smaller circle and the first name only. */
  small?: boolean;
}

/** The signed-in person: initials, name (a link to the account page) and a small menu with Sign Out. */
export function UserMenu({ onNavigate, tone = "light", detail, small = false }: UserMenuProps) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, () => setOpen(false));
  if (!user) return null;
  const dark = tone === "dark";
  const account = (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    onNavigate("/account");
  };
  return (
    <div ref={ref} className="relative flex items-center gap-1.5 sm:gap-2.5 shrink-0">
      <a href="/account" onClick={account} tabIndex={-1} aria-hidden="true" className={`${small ? "w-8 h-8 text-[11px]" : "w-10 h-10 xl:w-11 xl:h-11 text-sm xl:text-[15px]"} rounded-full flex items-center justify-center font-bold text-white shrink-0 ${dark ? "bg-[#1D3A6B]" : "bg-tuklas-topbar"}`}>
        {initialsOf(user.name)}
      </a>
      <span className="leading-tight min-w-0">
        <a href="/account" onClick={account} aria-label={user.name} title="My account" className={`block font-semibold truncate hover:underline ${small ? "text-[13px] max-w-[64px]" : "text-sm xl:text-[15px] max-w-[170px]"} ${dark ? "text-white" : "text-tuklas-topbar"}`}>
          {small ? user.name.split(/\s+/)[0] : user.name}
        </a>
        {detail && !small && <span className={`block text-xs ${dark ? "text-blue-200/80" : "text-slate-500"}`}>{detail}</span>}
      </span>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" className={`p-1.5 rounded-lg shrink-0 ${dark ? "text-white hover:bg-white/10" : "text-tuklas-topbar hover:bg-white"}`}>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-50">
          <button type="button" role="menuitem" onClick={account} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 text-left">
            <UserCircle className="w-4 h-4 text-tuklas-primary" />
            My Account
          </button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); logout(); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 text-left">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
