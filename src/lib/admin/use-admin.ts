import { useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";

export interface StaffAccount { id: string; name: string; email: string; role: string; disabled?: boolean }
export interface StudentAccount extends StaffAccount { privacyAccepted?: boolean; guardianConsent?: boolean | null }
export interface AuditEntry { id: string; action: string; actorId: string | null; targetId: string | null; createdAt: string }
/** The card in which the result of an action is shown. */
export type AdminArea = "create" | "staff" | "privacy";
export interface NewAccount { name: string; email: string; password: string; role: string; verifyMathematics: boolean }

const EMPTY: NewAccount = { name: "", email: "", password: "", role: "TEACHER", verifyMathematics: false };

async function post(url: string, body: object = {}) {
  const res = await authFetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, json: await res.json().catch(() => ({})) };
}

/** Everything the administrator page reads and does. Nothing is loaded until `active` (an administrator is signed in). */
export function useAdmin(active: boolean) {
  const [accounts, setAccounts] = useState<StaffAccount[] | null>(null);
  const [mathVerified, setMathVerified] = useState<Set<string>>(new Set()); // Phase 51: verified as Mathematics teachers
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [uptime, setUptime] = useState<number | null>(null);
  const [form, setForm] = useState<NewAccount>(EMPTY);
  const [query, setQuery] = useState("");
  const [students, setStudents] = useState<StudentAccount[] | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string; area: AdminArea } | null>(null);
  const say = (area: AdminArea, ok: boolean, text: string) => setMessage({ area, ok, text });

  const loadAccounts = async () => {
    try {
      const lists = await Promise.all(["TEACHER", "ADMIN"].map(async (role) => {
        const res = await authFetch(`/api/admin/users?role=${role}&limit=200`);
        const json = res.ok ? await res.json() : null;
        return Array.isArray(json?.data?.users) ? json.data.users : [];
      }));
      setAccounts(lists.flat());
      const auth = await authFetch("/api/admin/subject-authorizations");
      if (auth.ok) setMathVerified(new Set(((await auth.json()).data ?? []).filter((a: any) => a.subjectCode === "MATH").map((a: any) => a.userId as string)));
    } catch { setAccounts((a) => a ?? []); }
  };
  const loadAudit = async () => {
    try {
      const res = await authFetch("/api/admin/audit?limit=15");
      if (res.ok) setAudit((await res.json()).data?.entries ?? []);
    } catch { /* the list stays as it is */ }
  };
  const loadSummary = async () => {
    try {
      const res = await authFetch("/api/admin/system-summary");
      if (res.ok) setUptime((await res.json()).serverUptime ?? null);
    } catch { /* shown only when it is known */ }
  };
  useEffect(() => { if (active) { loadAccounts(); loadAudit(); loadSummary(); } }, [active]);

  const finish = (area: AdminArea, ok: boolean, text: string) => { say(area, ok, text); loadAccounts(); loadAudit(); };

  const createAccount = async () => {
    setMessage(null);
    const { ok, json } = await post("/api/admin/users", form);
    if (!ok) return say("create", false, json.error || "Could not create the account");
    finish("create", true, `Created ${form.role.toLowerCase()} account for ${form.email}. Share the password with them privately.${json.data?.warning ? ` ${json.data.warning}` : ""}`);
    setForm({ ...EMPTY, role: form.role });
  };

  const accountAction = async (id: string, action: "disable" | "enable" | "revoke-sessions" | "reset-password", body?: object) => {
    setMessage(null);
    const { ok, json } = await post(`/api/admin/users/${id}/${action}`, body);
    finish("staff", ok, ok ? json.note || "Done." : json.error || "That action failed");
  };

  const setMathAuthorization = async (id: string, verify: boolean) => {
    setMessage(null);
    const { ok, json } = await post(`/api/admin/users/${id}/subject-authorization${verify ? "" : "/revoke"}`, { subjectCode: "MATH" });
    finish("staff", ok, ok ? (verify ? "Mathematics authorization verified." : "Mathematics authorization removed.") : json.error || "That action failed");
  };

  const searchStudents = async () => {
    if (query.trim().length < 3) { setStudents(null); return say("privacy", false, "Type at least 3 characters of the student's email or name."); }
    const res = await authFetch(`/api/admin/users?role=STUDENT&limit=20&q=${encodeURIComponent(query.trim())}`);
    setStudents(res.ok ? ((await res.json()).data?.users ?? []) : []);
  };

  const exportData = async (area: AdminArea, id: string, email: string) => {
    setMessage(null);
    const res = await authFetch(`/api/admin/users/${id}/data-export`);
    if (!res.ok) return say(area, false, (await res.json().catch(() => ({}))).error || "The export failed");
    const url = URL.createObjectURL(new Blob([JSON.stringify((await res.json()).data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `tuklas-data-${email.replace(/[^a-z0-9]+/gi, "_")}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    say(area, true, "The data export was downloaded. Treat the file as confidential.");
    loadAudit();
  };

  const eraseAccount = async (area: AdminArea, id: string, email: string) => {
    const typed = window.prompt(`This permanently erases ${email} and everything linked to the account (progress, answers, tutor conversations). It cannot be undone.\n\nType the email address to confirm:`);
    if (!typed) return;
    setMessage(null);
    const { ok, json } = await post(`/api/admin/users/${id}/erase`, { confirmEmail: typed });
    finish(area, ok, ok ? "The account and its data were erased." : json.error || "The erasure failed");
    if (area === "privacy") searchStudents();
  };

  return { accounts, mathVerified, audit, uptime, form, setForm, query, setQuery, students, message, createAccount, accountAction, setMathAuthorization, searchStudents, exportData, eraseAccount };
}
export type Admin = ReturnType<typeof useAdmin>;
