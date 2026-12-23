import React, { InputHTMLAttributes, ReactNode, useRef } from "react";

/** Colors of an answer box once the answer is checked. */
export type Verdict = "right" | "wrong" | null;
export const VERDICT_BOX: Record<"right" | "wrong", string> = { right: "border-emerald-500 bg-emerald-50", wrong: "border-[#E3A93B] bg-[#FFFBF0]" };

export interface TypedAnswerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** Signs that some phone keypads do not have. */
  keys: string[];
  /** For a number the minus key turns the sign on and off; elsewhere it is typed where the cursor is. */
  number?: boolean;
  verdict?: Verdict;
  note?: ReactNode;
  /** Shown after the box, for example "cm". */
  unit?: string;
  testId?: string;
  input?: InputHTMLAttributes<HTMLInputElement>;
}

/** The answer box of every typed question, with a few keys beside it. */
export function TypedAnswer({ id, value, onChange, disabled = false, placeholder, keys, number = false, verdict = null, note, unit, testId, input }: TypedAnswerProps) {
  const box = useRef<HTMLInputElement>(null);
  const text = String(value ?? "");

  /** Puts `add` in place of the selected letters (`back`: also takes away the one before the cursor) and leaves the cursor after it. */
  const edit = (add: string, back = false) => {
    const el = box.current;
    let from = el?.selectionStart ?? text.length;
    const to = el?.selectionEnd ?? text.length;
    if (back && from === to) from = Math.max(0, from - 1);
    const next = text.slice(0, from) + add + text.slice(to);
    onChange(next);
    requestAnimationFrame(() => el?.setSelectionRange(from + add.length, from + add.length));
  };
  const press = (key: string) => (key === "-" && number ? onChange(text.trim().startsWith("-") ? text.replace(/^\s*-/, "") : `-${text.trim()}`) : edit(key));
  const keyClass = "h-9 min-w-9 px-2.5 rounded-md border border-[#D9E2F5] bg-white text-[15px] text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary disabled:opacity-50";

  return (
    <div>
      <label htmlFor={id} className="block mb-1.5 text-[15px] font-medium text-tuklas-topbar">Your Answer:</label>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
        <input
          ref={box}
          id={id}
          data-testid={testId}
          type="text"
          autoComplete="off"
          value={text}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`h-12 min-w-0 flex-1 basis-56 sm:max-w-[360px] px-3.5 rounded-lg border text-[17px] text-tuklas-topbar placeholder:text-slate-400 placeholder:text-[15px] focus:outline-none focus:border-tuklas-primary focus:ring-4 focus:ring-[#DCE8FF] ${verdict ? VERDICT_BOX[verdict] : "border-[#A9B8D6] bg-white disabled:bg-slate-50"}`}
          {...input}
        />
        {unit && <span className="-ml-1 text-[15px] text-slate-600">{unit}</span>}
        {!disabled && (
          // The box keeps its cursor while the keys are used.
          <div role="group" aria-label="Answer keys" onMouseDown={(e) => e.preventDefault()} className="flex items-center gap-1.5 rounded-lg border border-[#D9E2F5] bg-[#F5F7FC] p-1.5">
            {keys.map((key) => (
              <button key={key} type="button" onClick={() => press(key)} aria-label={key === "-" ? (number ? "Change the sign" : "Minus") : key === "." ? "Decimal point" : key === "=" ? "Equals" : key} className={keyClass}>
                {key === "-" ? "−" : key}
              </button>
            ))}
            <button type="button" onClick={() => edit("", true)} disabled={!text} className={`${keyClass} whitespace-nowrap`}><span aria-hidden="true">← </span><span className="max-sm:sr-only">Backspace</span></button>
            <button type="button" onClick={() => onChange("")} disabled={!text} className={keyClass}>Clear</button>
          </div>
        )}
      </div>
      {note && <p id={`${id}-note`} className="mt-2 text-[13px] text-slate-500">{note}</p>}
    </div>
  );
}
