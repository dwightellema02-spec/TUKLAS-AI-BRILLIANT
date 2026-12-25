import React from "react";

/** A percentage as a ring. `caption` is a small line under the number (phones only on the dashboard). */
export function ProgressRing({ percent, size = 124, stroke = 13, label, caption }: { percent: number; size?: number; stroke?: number; label: string; caption?: string }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="tuklas-ring" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#1569F3" />
            <stop offset="1" stopColor="#1B4DAA" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#D3DFF9" strokeWidth={stroke} />
        {value > 0 && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#tuklas-ring)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        )}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-[28px] font-bold text-tuklas-topbar leading-none">
        {value}%
        {caption && <span className="mt-1 text-[10px] font-medium text-slate-500 lg:hidden">{caption}</span>}
      </span>
    </div>
  );
}
