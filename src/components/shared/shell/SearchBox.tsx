import React, { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useDismiss } from "@/components/shared/shell/useDismiss";

export interface SearchEntry {
  id: string;
  /** Group shown on the right, for example "Lesson" or "Skill". */
  kind: string;
  title: string;
  detail?: string;
  path: string;
}

export interface SearchBoxProps {
  placeholder: string;
  /** Loads what can be found. It is called once, when the box is first used. */
  load: () => Promise<SearchEntry[]>;
  onNavigate: (path: string) => void;
  autoFocus?: boolean;
  onDone?: () => void;
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Search over what this person can already open. Everything happens in the page: it adds no server calls beyond the normal lists. */
export function SearchBox({ placeholder, load, onNavigate, autoFocus = false, onDone }: SearchBoxProps) {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  useDismiss(open, ref, () => setOpen(false));

  const start = () => {
    setOpen(true);
    if (started.current) return;
    started.current = true;
    load().then(setEntries).catch(() => { started.current = false; setEntries([]); });
  };
  useEffect(() => { if (autoFocus) start(); }, []);

  const words = norm(text).split(/\s+/).filter(Boolean);
  const found = words.length === 0 ? [] : (entries ?? []).filter((e) => { const hay = norm(`${e.title} ${e.detail ?? ""} ${e.kind}`); return words.every((w) => hay.includes(w)); }).slice(0, 8);
  useEffect(() => { setCursor(0); }, [text]);

  const choose = (e?: SearchEntry) => {
    if (!e) return;
    setOpen(false);
    setText("");
    onDone?.();
    onNavigate(e.path);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, found.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(found[cursor]); }
    else if (e.key === "Escape") onDone?.();
  };
  const showList = open && words.length > 0;

  return (
    <div ref={ref} className="relative w-full">
      <Search aria-hidden="true" className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-tuklas-topbar pointer-events-none" />
      <input
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && found[cursor] ? `${listId}-${cursor}` : undefined}
        aria-label={placeholder}
        autoFocus={autoFocus}
        value={text}
        onFocus={start}
        onChange={(e) => { setText(e.target.value); start(); }}
        onKeyDown={onKey}
        placeholder={placeholder}
        className="w-full h-11 pl-12 pr-4 rounded-full bg-white border border-[#C9D6F5] text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-tuklas-primary focus:ring-2 focus:ring-blue-200"
      />
      {showList && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-slate-200 shadow-lg z-50 max-h-96 overflow-y-auto p-1.5 text-left">
          {entries === null ? (
            <li className="px-3 py-3 text-sm text-slate-500">Searching…</li>
          ) : found.length === 0 ? (
            <li className="px-3 py-3 text-sm text-slate-500">Nothing found for “{text.trim()}”.</li>
          ) : (
            found.map((e, i) => (
              <li key={`${e.kind}-${e.id}`} id={`${listId}-${i}`} role="option" aria-selected={i === cursor}>
                <button type="button" tabIndex={-1} onMouseEnter={() => setCursor(i)} onClick={() => choose(e)} className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left ${i === cursor ? "bg-[#E9EEFA]" : ""}`}>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900 truncate">{e.title}</span>
                    {e.detail && <span className="block text-xs text-slate-500 truncate">{e.detail}</span>}
                  </span>
                  <span className="text-[11px] font-semibold text-tuklas-primary bg-blue-50 rounded-full px-2 py-0.5 shrink-0">{e.kind}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
