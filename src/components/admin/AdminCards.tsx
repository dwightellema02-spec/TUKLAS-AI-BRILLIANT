import React, { ReactNode, useState } from "react";
import { BadgeCheck, Download, History, Search, ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { Panel } from "@/components/ui/Panel";
import { btnLink, btnOutline, btnPrimary, field, fieldLabel, noteError, noteOk, selectField } from "@/components/ui/styles";
import type { Admin, AdminArea, AuditEntry, StaffAccount } from "@/lib/admin/use-admin";

const pill = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-semibold whitespace-nowrap";
const PILL = { blue: "bg-[#E7EEFD] text-[#1E40AF]", green: "bg-[#D9F7E4] text-[#14713A]", amber: "bg-[#FEF3C7] text-[#92400E]", grey: "bg-[#E8ECF4] text-slate-700", red: "bg-[#FEE2E2] text-[#B91C1C]" };
const Pill = ({ tone, children }: { tone: keyof typeof PILL; children: ReactNode }) => <span className={`${pill} ${PILL[tone]}`}>{children}</span>;

function Result({ admin, area }: { admin: Admin; area: AdminArea }) {
  const m = admin.message;
  return m?.area === area ? <p role="status" className={`my-3 ${m.ok ? noteOk : noteError}`}>{m.text}</p> : null;
}

const SHOW: Array<[string, string, (a: StaffAccount, verified: boolean) => boolean]> = [
  ["ALL", "All staff", () => true],
  ["TEACHER", "Teachers", (a) => a.role === "TEACHER"],
  ["WAITING", "Waiting for verification", (a, v) => a.role === "TEACHER" && !v && !a.disabled],
  ["ADMIN", "Administrators", (a) => a.role === "ADMIN"],
  ["DISABLED", "Disabled accounts", (a) => !!a.disabled],
];

/** Every teacher and administrator, whether they are verified for Mathematics, and what can be done with the account. */
export function StaffAccountsCard({ admin, me }: { admin: Admin; me?: string }) {
  const [text, setText] = useState("");
  const [show, setShow] = useState("ALL");
  const all = admin.accounts ?? [];
  const test = SHOW.find(([id]) => id === show)![2];
  const q = text.trim().toLowerCase();
  const list = all.filter((a) => test(a, admin.mathVerified.has(a.id)) && (!q || a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)));
  const resetPassword = (a: StaffAccount) => {
    const pw = window.prompt(`Temporary password for ${a.email} (8+ characters, a letter and a digit)`);
    if (pw) admin.accountAction(a.id, "reset-password", { temporaryPassword: pw });
  };
  return (
    <Panel icon={<Users />} title="Staff Accounts & Teacher Verification">
      <p className="-mt-1 text-sm text-slate-600 leading-relaxed">Only a teacher you have verified for Mathematics can write or publish lessons and questions.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <label className="relative flex-1 min-w-[220px]"><span className="sr-only">Search the staff list</span><Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" /><input type="search" placeholder="Search name or address" value={text} onChange={(e) => setText(e.target.value)} className={`${field} pl-9!`} /></label>
        <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)} className={`${selectField} sm:w-60!`}>{SHOW.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
      </div>
      <Result admin={admin} area="staff" />
      <ul className="mt-2 divide-y divide-[#EDF1FB]">
        {list.map((a) => {
          const verified = admin.mathVerified.has(a.id);
          return (
            <li key={a.id} data-testid={`account-${a.email}`} className="py-3.5 grid gap-x-4 gap-y-2.5 lg:grid-cols-[minmax(0,1fr)_auto] min-[90rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_330px] items-center">
              <div className="flex items-center gap-3 min-w-0">
                <span aria-hidden="true" className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${a.disabled ? "bg-[#E8ECF4] text-slate-500" : "bg-[#D3DFF5] text-tuklas-topbar"}`}>{initialsOf(a.name.replace(/\s*\(.*\)\s*$/, ""))}</span>
                <span className="min-w-0"><b className={`block text-[15px] leading-snug break-words ${a.disabled ? "text-slate-500" : "text-tuklas-topbar"}`}>{a.name}{a.id === me && <span className="font-medium text-slate-500"> (you)</span>}</b><span className="block text-sm text-slate-600 break-all">{a.email}</span></span>
              </div>
              <div className="flex flex-wrap gap-2 lg:col-start-1 min-[90rem]:col-start-2">
                <Pill tone={a.role === "ADMIN" ? "grey" : "blue"}>{a.role === "ADMIN" ? "Administrator" : "Teacher"}</Pill>
                <Pill tone={verified ? "green" : "amber"}>{verified && <BadgeCheck className="w-4 h-4" />}{verified ? "Mathematics verified" : "Mathematics not verified"}</Pill>
                {a.disabled && <Pill tone="red">Account disabled</Pill>}
              </div>
              {a.id !== me && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 lg:justify-end lg:col-start-2 lg:row-start-1 lg:row-span-2 min-[90rem]:col-start-3 min-[90rem]:row-span-1">
                  {!a.disabled && <button type="button" onClick={() => admin.setMathAuthorization(a.id, !verified)} aria-label={`${verified ? "Remove" : "Verify"} Mathematics authorization for ${a.email}`} className={btnLink}>{verified ? "Remove verification" : "Verify for Mathematics"}</button>}
                  <button type="button" onClick={() => admin.accountAction(a.id, a.disabled ? "enable" : "disable")} className={btnLink}>{a.disabled ? "Enable" : "Disable"}</button>
                  <MoreMenu label={`More actions for ${a.email}`} actions={[
                    { label: "Reset password", onSelect: () => resetPassword(a) },
                    { label: "Sign out devices", onSelect: () => admin.accountAction(a.id, "revoke-sessions") },
                    { label: "Export data", ariaLabel: `Export data of ${a.email}`, onSelect: () => admin.exportData("staff", a.id, a.email) },
                    { label: "Erase account", ariaLabel: `Erase ${a.email}`, danger: true, onSelect: () => admin.eraseAccount("staff", a.id, a.email) },
                  ]} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="py-6 text-center text-sm text-slate-600">{admin.accounts === null ? "Loading the accounts..." : "No account matches."}</p>}
    </Panel>
  );
}

export function CreateAccountCard({ admin }: { admin: Admin }) {
  const { form, setForm } = admin;
  return (
    <Panel icon={<UserPlus />} title="Create a Staff Account">
      <form onSubmit={(e) => { e.preventDefault(); admin.createAccount(); }} className="space-y-3.5">
        <div><label htmlFor="acct-name" className={fieldLabel}>Full name</label><input id="acct-name" required autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} /></div>
        <div><label htmlFor="acct-email" className={fieldLabel}>Email</label><input id="acct-email" required type="email" autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} /></div>
        <div>
          <label htmlFor="acct-password" className={fieldLabel}>Temporary password</label>
          <input id="acct-password" required type="password" autoComplete="new-password" aria-describedby="acct-password-rule" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={field} />
          <p id="acct-password-rule" className="mt-1.5 text-[13px] text-slate-600">8 or more characters, with a letter and a digit</p>
        </div>
        <div><label htmlFor="acct-role" className={fieldLabel}>Role</label><select id="acct-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={selectField}><option value="TEACHER">Teacher</option><option value="ADMIN">Admin</option></select></div>
        <label className="flex items-start gap-2.5 text-sm text-slate-700 leading-snug"><input type="checkbox" checked={form.verifyMathematics} onChange={(e) => setForm({ ...form, verifyMathematics: e.target.checked })} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-tuklas-primary" />I have verified this person as a Mathematics teacher</label>
        <button type="submit" className={`${btnPrimary} w-full`}>Create account</button>
      </form>
      <Result admin={admin} area="create" />
    </Panel>
  );
}

/** RA 10173 (Data Privacy Act): a copy of a learner's data, or its erasure. */
export function PrivacyTasksCard({ admin }: { admin: Admin }) {
  return (
    <Panel icon={<ShieldCheck />} title="RA 10173 Privacy Tasks">
      <p className="-mt-1 text-sm text-slate-600 leading-relaxed">When a learner or parent asks, export a copy of the learner's data or erase it.</p>
      <form data-testid="student-search" onSubmit={(e) => { e.preventDefault(); admin.searchStudents(); }} className="mt-3 flex gap-2.5">
        <input aria-label="Find a student" placeholder="Learner's email or name" value={admin.query} onChange={(e) => admin.setQuery(e.target.value)} className={`${field} min-w-0`} />
        <button type="submit" className={btnOutline}>Find</button>
      </form>
      <Result admin={admin} area="privacy" />
      {admin.students && (
        <ul data-testid="student-hits" className="mt-2 divide-y divide-[#EDF1FB]">
          {admin.students.length === 0 && <li className="py-3 text-sm text-slate-600">No student matches.</li>}
          {admin.students.map((s) => (
            <li key={s.id} data-testid={`account-${s.email}`} className="py-3">
              <b className="block text-[15px] text-tuklas-topbar leading-snug break-words">{s.name}</b>
              <span className="block text-sm text-slate-600 break-all">{s.email}</span>
              <span className="block mt-0.5 text-[13px] text-slate-600">Privacy notice {s.privacyAccepted ? "accepted" : "not accepted yet"}, guardian consent {s.guardianConsent ? "recorded" : "not recorded"}</span>
              <span className="mt-1.5 flex flex-wrap gap-x-5">
                <button type="button" onClick={() => admin.exportData("privacy", s.id, s.email)} aria-label={`Export data of ${s.email}`} className={btnLink}><Download className="w-4 h-4" />Export data</button>
                <button type="button" onClick={() => admin.eraseAccount("privacy", s.id, s.email)} aria-label={`Erase ${s.email}`} className={`${btnLink} text-[#B42318]!`}><Trash2 className="w-4 h-4" />Erase</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

const ACTION_NAMES: Record<string, string> = {
  "admin.user.create": "Account created",
  "admin.user.disable": "Account turned off",
  "admin.user.enable": "Account turned on",
  "admin.user.revoke_sessions": "Signed out on all devices",
  "admin.user.reset_password": "Password reset",
  "admin.user.role": "Role changed",
  "admin.subject_authorization.grant": "Mathematics teacher verified",
  "admin.subject_authorization.revoke": "Mathematics verification removed",
  "auth.password.change": "Password changed",
  "auth.sessions.revoke_all": "Signed out everywhere",
  "auth.login.blocked_disabled": "Sign-in stopped: account is off",
  "privacy.export.self": "Own data downloaded",
  "privacy.export.admin": "Data exported by an administrator",
  "privacy.erase": "Account and data erased",
  "rma.results.save": "RMA results saved",
  "rma.results.export": "Coded RMA sheet exported",
  "research.export.identified": "Research data exported with names",
  "lesson.status": "Lesson status changed",
  "lesson.import_draft": "Lesson draft imported",
  "lesson.authoring_denied": "Lesson editing refused",
  "block.create": "Lesson part added",
  "block.update": "Lesson part changed",
  "block.delete": "Lesson part deleted",
};

/** The last 15 entries of the security log. */
export function SecurityActivityCard({ audit, names, className }: { audit: AuditEntry[]; names: Map<string, string>; className?: string }) {
  return (
    <Panel icon={<History />} title="Recent Security Activity" className={className}>
      <ul data-testid="audit-list" className="divide-y divide-[#EDF1FB]">
        {audit.length === 0 && <li className="text-sm text-slate-600">Nothing recorded yet.</li>}
        {audit.map((e) => (
          <li key={e.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-sm">
            <span className="min-w-0"><b className="font-semibold text-tuklas-topbar">{ACTION_NAMES[e.action] ?? "Other activity"}</b>{e.actorId && names.has(e.actorId) && <span className="text-slate-600"> by {names.get(e.actorId)}</span>}<span className="block font-mono text-xs text-slate-500 break-all">{e.action}</span></span>
            <time dateTime={e.createdAt} className="text-[13px] text-slate-600 whitespace-nowrap">{new Date(e.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
