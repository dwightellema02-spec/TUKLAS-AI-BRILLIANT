import React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { asMath } from "@/lib/practice/answer-text";

export interface OrderingQuestionProps {
  items: string[];
  value: string[];
  onChange: (val: string[]) => void;
  disabled?: boolean;
}

export function OrderingQuestion({ items = [], value = [], onChange, disabled = false }: OrderingQuestionProps) {
  // Until something is moved, the items are shown as they were given.
  const currentList = value && value.length === items.length ? value : items;

  const move = (fromIndex: number, toIndex: number) => {
    if (disabled) return;
    if (toIndex < 0 || toIndex >= currentList.length) return;
    const next = [...currentList];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange(next);
  };
  const arrow = "w-10 h-10 rounded-lg border border-[#D9E2F5] flex items-center justify-center text-tuklas-primary hover:border-tuklas-primary hover:bg-[#F5F8FF] disabled:opacity-35 disabled:hover:border-[#D9E2F5] disabled:hover:bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-accent-blue";

  return (
    <div>
      <p className="mb-2 text-[15px] font-medium text-tuklas-topbar">Move the items with the arrows. <span className="font-normal text-slate-500">The top one comes first.</span></p>
      <ol className="space-y-2">
        {currentList.map((item, index) => (
          <li key={`${item}-${index}`} className="pl-3.5 pr-2 py-1.5 rounded-xl border border-[#D9E2F5] bg-white flex items-center gap-3">
            <span aria-hidden="true" className="w-7 h-7 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] font-semibold flex items-center justify-center shrink-0">{index + 1}</span>
            <span className="flex-1 min-w-0 text-base font-medium"><MathText content={asMath(item)} className="text-tuklas-topbar" /></span>
            <button type="button" aria-label={`Move ${item} up`} disabled={disabled || index === 0} onClick={() => move(index, index - 1)} className={arrow}><ArrowUp className="w-4 h-4" /></button>
            <button type="button" aria-label={`Move ${item} down`} disabled={disabled || index === currentList.length - 1} onClick={() => move(index, index + 1)} className={arrow}><ArrowDown className="w-4 h-4" /></button>
          </li>
        ))}
      </ol>
    </div>
  );
}
