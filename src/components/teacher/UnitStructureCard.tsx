import React, { useState } from "react";
import { ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { authFetch } from "@/lib/auth/auth-context";
import { Dialog } from "@/components/ui/Dialog";
import { MathText } from "@/components/ui/MathText";
import { Panel } from "@/components/ui/Panel";
import { btnLink, btnOutline, btnPrimary, field, fieldLabel, noteError, textarea } from "@/components/ui/styles";

interface Skill { id: string; title: string; description?: string | null; difficulty: number }
interface Competency { id: string; code: string; statement: string; skills?: Skill[] }
interface Renaming { kind: "skills" | "competencies"; id: string; field: "title" | "statement"; label: string; current: string; value: string }

const iconButton = "w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 disabled:opacity-50";

/**
 * The competencies and skills of one unit, with forms to add, rename and remove them. Skills are what mastery, practice and the teacher's
 * analytics are measured against, so a new lesson's questions should be tied to a skill created here.
 */
export function UnitStructureCard({ unit, onChanged }: { unit: { id: string; title: string; createdById?: string | null; competencies?: Competency[] }; onChanged: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [statement, setStatement] = useState("");
  const [skillFor, setSkillFor] = useState<string | null>(null);
  const [skillTitle, setSkillTitle] = useState("");
  const [skillDesc, setSkillDesc] = useState("");
  const [skillDiff, setSkillDiff] = useState("2");
  const [renaming, setRenaming] = useState<Renaming | null>(null);

  const call = async (url: string, method: string, body?: unknown): Promise<boolean> => {
    setBusy(true); setError(null);
    try {
      const res = await authFetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error || "That did not work"); return false; }
      onChanged();
      return true;
    } catch {
      setError("That did not work. Check the internet connection, then try again.");
      return false;
    } finally { setBusy(false); }
  };

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renaming) return;
    const next = renaming.value.trim(), { kind, id, field: name, current } = renaming;
    setRenaming(null); // a refusal is shown on the card
    if (next && next !== current) await call(`/api/${kind}/${id}`, "PUT", { [name]: next });
  };

  const comps = unit.competencies ?? [];
  return (
    <Panel icon={<ListChecks />} title="Competencies and Skills" testId="unit-structure" bodyClassName="space-y-4">
      <p className="text-sm text-slate-600">What this unit teaches. Lessons and questions are tied to these skills, and mastery is measured on them.</p>
      {error && <p role="alert" className={noteError}>{error}</p>}

      {comps.length === 0 && <p className="text-sm text-slate-600">No competencies yet.</p>}
      <ul className="space-y-3">
        {comps.map((c) => (
          <li key={c.id} className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-3.5" data-testid={`competency-${c.code}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0"><p className="text-[13px] font-semibold text-tuklas-primary">{c.code}</p><div className="mt-0.5 text-sm font-semibold text-tuklas-topbar leading-snug"><MathText content={c.statement} /></div></div>
              <div className="flex shrink-0 -mr-1 -mt-1">
                <button type="button" aria-label={`Edit competency ${c.code}`} title="Edit" onClick={() => setRenaming({ kind: "competencies", id: c.id, field: "statement", label: "Competency statement", current: c.statement, value: c.statement })} className={`${iconButton} hover:bg-[#E7EEFD] hover:text-tuklas-primary`}><Pencil className="w-4 h-4" /></button>
                <button type="button" aria-label={`Delete competency ${c.code}`} title="Delete" disabled={busy} onClick={() => { if (window.confirm(`Delete competency ${c.code}?`)) call(`/api/competencies/${c.id}`, "DELETE"); }} className={`${iconButton} hover:bg-[#FEF3F2] hover:text-[#B42318]`}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            {(c.skills ?? []).length > 0 && (
              <ul className="mt-2 border-t border-[#E1E9F8] divide-y divide-[#E1E9F8]">
                {(c.skills ?? []).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 py-1.5 text-sm text-slate-800" data-testid={`skill-${s.title}`}>
                    <span className="min-w-0">{s.title}<span className="block text-[13px] text-slate-600">Difficulty {s.difficulty} of 5</span></span>
                    <span className="flex shrink-0 -mr-1">
                      <button type="button" aria-label={`Rename skill ${s.title}`} title="Rename" onClick={() => setRenaming({ kind: "skills", id: s.id, field: "title", label: "Skill name", current: s.title, value: s.title })} className={`${iconButton} hover:bg-[#E7EEFD] hover:text-tuklas-primary`}><Pencil className="w-4 h-4" /></button>
                      <button type="button" aria-label={`Delete skill ${s.title}`} title="Delete" disabled={busy} onClick={() => { if (window.confirm(`Delete skill "${s.title}"?`)) call(`/api/skills/${s.id}`, "DELETE"); }} className={`${iconButton} hover:bg-[#FEF3F2] hover:text-[#B42318]`}><Trash2 className="w-4 h-4" /></button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {skillFor === c.id ? (
              <form className="mt-2 pt-3 border-t border-[#E1E9F8] space-y-3" data-testid="add-skill-form" onSubmit={async (e) => { e.preventDefault(); if (await call(`/api/competencies/${c.id}/skills`, "POST", { title: skillTitle, description: skillDesc || undefined, difficulty: Number(skillDiff) })) { setSkillTitle(""); setSkillDesc(""); setSkillFor(null); } }}>
                <div><label className={fieldLabel} htmlFor={`skill-title-${c.id}`}>Skill title</label><input id={`skill-title-${c.id}`} value={skillTitle} onChange={(e) => setSkillTitle(e.target.value)} required maxLength={120} placeholder="e.g. Add and subtract rational numbers" className={field} /></div>
                <div><label className={fieldLabel} htmlFor={`skill-desc-${c.id}`}>What the learner can do (optional)</label><input id={`skill-desc-${c.id}`} value={skillDesc} onChange={(e) => setSkillDesc(e.target.value)} maxLength={500} className={field} /></div>
                <div><label className={fieldLabel} htmlFor={`skill-diff-${c.id}`}>Difficulty (1 easy - 5 hard)</label><input id={`skill-diff-${c.id}`} type="number" min={1} max={5} step={0.5} value={skillDiff} onChange={(e) => setSkillDiff(e.target.value)} className={`${field} w-28!`} /></div>
                <div className="flex flex-wrap gap-2.5"><button type="submit" disabled={busy} className={btnPrimary}>Add skill</button><button type="button" onClick={() => setSkillFor(null)} className={btnOutline}>Cancel</button></div>
              </form>
            ) : (
              <button type="button" onClick={() => { setSkillFor(c.id); setError(null); }} className={`${btnLink} mt-1.5`} aria-label={`Add a skill to ${c.code}`}><Plus className="w-4 h-4" />Add a skill</button>
            )}
          </li>
        ))}
      </ul>

      <form className="border-t border-[#E8EEFB] pt-4 space-y-3" data-testid="add-competency-form" onSubmit={async (e) => { e.preventDefault(); if (await call(`/api/units/${unit.id}/competencies`, "POST", { code: code || undefined, statement })) { setCode(""); setStatement(""); } }}>
        <h3 className="text-[15px] font-bold text-tuklas-topbar">Add a Competency</h3>
        <div><label className={fieldLabel} htmlFor="competency-code">Code (optional, e.g. the DepEd code)</label><input id="competency-code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={40} className={`${field} sm:w-56!`} /></div>
        <div><label className={fieldLabel} htmlFor="competency-statement">Competency statement</label><textarea id="competency-statement" value={statement} onChange={(e) => setStatement(e.target.value)} required maxLength={400} rows={2} className={textarea} /></div>
        <button type="submit" disabled={busy} className={btnOutline}><Plus className="w-4 h-4" />Add competency</button>
      </form>

      {renaming && (
        <Dialog
          title={renaming.kind === "skills" ? "Rename Skill" : "Edit Competency"}
          onClose={() => setRenaming(null)}
          footer={<><button type="button" onClick={() => setRenaming(null)} className={btnOutline}>Cancel</button><button type="submit" form="rename-form" disabled={!renaming.value.trim()} className={btnPrimary}>Save</button></>}
        >
          <form id="rename-form" onSubmit={saveName}>
            <label htmlFor="rename-value" className={fieldLabel}>{renaming.label}</label>
            {renaming.kind === "skills" ? (
              <input id="rename-value" value={renaming.value} maxLength={120} onChange={(e) => setRenaming({ ...renaming, value: e.target.value })} className={field} />
            ) : (
              <textarea id="rename-value" rows={3} value={renaming.value} maxLength={400} onChange={(e) => setRenaming({ ...renaming, value: e.target.value })} className={textarea} />
            )}
          </form>
        </Dialog>
      )}
    </Panel>
  );
}
