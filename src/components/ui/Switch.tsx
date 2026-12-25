import React, { ReactNode } from "react";

/** A labelled on/off switch. The label is part of the button, so the whole line can be pressed. */
export function Switch({ label, checked, onChange, disabled = false, hideLabel = false, className = "" }: { label: ReactNode; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean; hideLabel?: boolean; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-2.5 py-1 text-sm font-medium text-tuklas-topbar text-left disabled:opacity-60 ${className}`}
    >
      <span className={hideLabel ? "sr-only" : "min-w-0"}>{label}</span>
      <span aria-hidden="true" className={`relative shrink-0 w-[42px] h-6 rounded-full transition-colors ${checked ? "bg-tuklas-primary" : "bg-[#AEBAD4]"}`}>
        <span className={`absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-[left] ${checked ? "left-[21px]" : "left-[3px]"}`} />
      </span>
    </button>
  );
}
