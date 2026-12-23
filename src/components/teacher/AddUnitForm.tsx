import React, { useState } from "react";
import { Plus } from "lucide-react";
import { authFetch } from "@/lib/auth/auth-context";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, selectField, textarea } from "@/components/ui/styles";

/** Adds a unit to Term 1, 2 or 3 (a term is created the first time it is used). */
export function AddUnitForm({ defaultTerm = 2, onCreated }: { defaultTerm?: number; onCreated: (unit: any) => void }) {
  const [open, setOpen] = useState(false);
  const [termNumber, setTermNumber] = useState(defaultTerm);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const res = await authFetch("/api/units", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ termNumber, title, description: description || undefined }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error || "The unit could not be added"); return; }
      setTitle(""); setDescription(""); setOpen(false);
      onCreated(json.data);
    } catch {
      setError("The unit could not be added. Check the internet connection, then try again.");
    } finally { setBusy(false); }
  };

  if (!open) return <button type="button" onClick={() => setOpen(true)} className={`${btnOutline} w-full`} data-testid="add-unit-open"><Plus className="w-4 h-4" />Add a Unit</button>;
  return (
    <form onSubmit={submit} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4 space-y-3.5" data-testid="add-unit-form">
      <div>
        <label htmlFor="unit-term" className={fieldLabel}>Term</label>
        <select id="unit-term" value={termNumber} onChange={(e) => setTermNumber(Number(e.target.value))} className={selectField}>
          {[1, 2, 3].map((n) => <option key={n} value={n}>Term {n}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="unit-title" className={fieldLabel}>Unit title</label>
        <input id="unit-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required placeholder="e.g. Number and Algebra: Rational Numbers" className={field} />
      </div>
      <div>
        <label htmlFor="unit-description" className={fieldLabel}>Short description (optional)</label>
        <textarea id="unit-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2} className={textarea} />
      </div>
      {error && <p role="alert" className={noteError}>{error}</p>}
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Adding…" : "Add unit"}</button>
        <button type="button" onClick={() => { setOpen(false); setError(null); }} className={btnOutline}>Cancel</button>
      </div>
    </form>
  );
}
