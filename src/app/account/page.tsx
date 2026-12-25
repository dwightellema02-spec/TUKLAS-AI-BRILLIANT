import React, { FormEvent, useState } from "react";
import { Download, KeyRound, LogOut, ShieldCheck, UserCircle } from "lucide-react";
import { useAuth, authFetch } from "@/lib/auth/auth-context";
import { AccessCard } from "@/components/shared/AccessCard";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteOk } from "@/components/ui/styles";

export interface AccountPageProps {
  onNavigate?: (path: string) => void;
}

const ROLE_NAME: Record<string, string> = { STUDENT: "Learner", TEACHER: "Mathematics Teacher", ADMIN: "Administrator" };

export default function AccountPage({ onNavigate }: AccountPageProps) {
  const { user, loading, logout } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dataMsg, setDataMsg] = useState<string | null>(null);
  const [allMsg, setAllMsg] = useState<string | null>(null);
  const go = (path: string) => (onNavigate ? onNavigate(path) : (window.location.pathname = path));

  if (loading) return <PageState loading title="Loading your account..." />;
  if (!user) return <AccessCard title="Sign in to manage your account" text="Your password, your data and your signed-in devices are here." signIn="Sign in" onHome={() => go("/")} />;

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (next !== confirm) return setMsg({ ok: false, text: "The new passwords do not match." });
    setBusy(true);
    try {
      const res = await authFetch("/api/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: current, newPassword: next }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not change the password");
      setMsg({ ok: true, text: json.note || "Password changed." });
      setCurrent(""); setNext(""); setConfirm("");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not change the password" });
    } finally { setBusy(false); }
  };

  const downloadMyData = async () => {
    setDataMsg(null);
    const res = await authFetch("/api/me/data-export");
    if (!res.ok) return setDataMsg("Could not prepare your data. Please try again.");
    const url = URL.createObjectURL(new Blob([JSON.stringify((await res.json()).data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "tuklas-my-data.json";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    setDataMsg("Your data was downloaded as tuklas-my-data.json.");
  };

  const signOutEverywhere = async () => {
    if (!window.confirm("Sign out on every device, including this one?")) return;
    const res = await authFetch("/api/auth/logout-all", { method: "POST" });
    if (!res.ok) return setAllMsg("Could not sign out everywhere. Please try again.");
    setAllMsg("Signed out everywhere.");
    await logout();
  };

  return (
    <StaffPage className="max-w-[1100px]!">
      <StaffHead title="My Account" />
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2 items-start">
        <div className="space-y-5 min-w-0">
          <Panel icon={<UserCircle />} title="Profile">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="w-14 h-14 shrink-0 rounded-full bg-tuklas-topbar text-white text-lg font-bold flex items-center justify-center">{initialsOf(user.name.replace(/\s*\(.*\)\s*$/, ""))}</span>
              <div className="min-w-0">
                <p className="text-[17px] font-bold text-tuklas-topbar leading-snug break-words">{user.name}</p>
                <p className="text-sm text-slate-600 break-all">{user.email}</p>
                <span className="mt-1.5 inline-flex px-2.5 py-1 rounded-full bg-[#E7EEFD] text-[#1E40AF] text-[13px] font-semibold">{ROLE_NAME[user.role] ?? user.role}</span>
              </div>
            </div>
          </Panel>
          <Panel icon={<ShieldCheck />} title="Your Data" testId="your-data">
            <p className="text-sm text-slate-700 leading-relaxed">You can download everything this system holds about you. To have your account and all its records erased, ask your teacher or the school's administrator.</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={downloadMyData} className={btnOutline}><Download className="w-4 h-4" />Download my data</button>
              <a href="/privacy" onClick={(e) => { e.preventDefault(); go("/privacy"); }} className="py-1.5 text-sm font-semibold text-tuklas-primary hover:underline">Read the privacy notice</a>
            </div>
            {dataMsg && <p role="status" className="mt-3 text-sm text-slate-700">{dataMsg}</p>}
          </Panel>
        </div>
        <div className="space-y-5 min-w-0">
          <Panel icon={<KeyRound />} title="Change Password">
            <form onSubmit={changePassword} data-testid="change-password-form" className="space-y-3.5">
              <div><label htmlFor="pw-current" className={fieldLabel}>Current password</label><input id="pw-current" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className={field} /></div>
              <div>
                <label htmlFor="pw-new" className={fieldLabel}>New password</label>
                <input id="pw-new" type="password" autoComplete="new-password" required aria-describedby="pw-rule" value={next} onChange={(e) => setNext(e.target.value)} className={field} />
                <p id="pw-rule" className="mt-1.5 text-[13px] text-slate-600">8 or more characters, with a letter and a digit</p>
              </div>
              <div><label htmlFor="pw-confirm" className={fieldLabel}>Confirm new password</label><input id="pw-confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} /></div>
              <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Saving..." : "Change password"}</button>
              {msg && <p role="status" className={msg.ok ? noteOk : noteError}>{msg.text}</p>}
            </form>
          </Panel>
          <Panel icon={<LogOut />} title="Sign Out Everywhere">
            <p className="text-sm text-slate-700 leading-relaxed">Use this if you lost a device or think someone else is signed in to your account.</p>
            <button type="button" onClick={signOutEverywhere} className={`${btnOutline} mt-4`}>Sign out on all devices</button>
            {allMsg && <p role="status" className="mt-3 text-sm text-slate-700">{allMsg}</p>}
          </Panel>
        </div>
      </div>
    </StaffPage>
  );
}
