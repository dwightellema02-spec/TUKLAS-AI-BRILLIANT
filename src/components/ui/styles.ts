/** Class names shared by the forms, tables and buttons of the teacher and administrator screens (docs/design/DESIGN_SYSTEM.md). */
const button = "inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary focus-visible:ring-offset-2 py-1.5 leading-snug";
export const btnPrimary = `${button} bg-tuklas-primary hover:bg-tuklas-primary-hover text-white`;
export const btnOutline = `${button} border border-[#C9D3EA] bg-white text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary`;
export const btnDanger = `${button} border border-[#F3C1BD] bg-white text-[#B42318] hover:bg-[#FEF3F2]`;
/** Text-only action inside a table row or a card. */
export const btnLink = "inline-flex items-center gap-1.5 min-h-[32px] text-sm font-semibold text-tuklas-primary hover:underline disabled:opacity-50 disabled:no-underline";

export const fieldLabel = "block mb-1.5 text-sm font-semibold text-tuklas-topbar";
export const field = "w-full min-h-[42px] rounded-lg border border-[#C9D3EA] bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-tuklas-primary focus:ring-2 focus:ring-tuklas-primary/20 disabled:bg-slate-50 disabled:text-slate-500";
/** For <select>. */
export const selectField = `${field} tuklas-select`;
export const textarea = `${field} py-2.5 leading-relaxed`;

/** Tables: put `tableWrap` around the table so that it scrolls inside its card on a narrow screen. */
export const tableWrap = "relative overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5";
export const th = "px-3 py-2.5 text-left text-[13px] font-semibold text-slate-700 bg-[#F5F8FF] whitespace-nowrap first:rounded-l-lg last:rounded-r-lg";
export const td = "px-3 py-2.5 text-sm text-slate-800 align-middle";
export const tr = "border-b border-[#EDF1FB] last:border-0";

/** Small coloured notes under a heading or a form. */
const note = "rounded-xl border px-3.5 py-2.5 text-sm";
export const noteError = `${note} border-[#F3C1BD] bg-[#FEF3F2] text-[#B42318]`;
export const noteOk = `${note} border-[#A6E0B8] bg-[#EFFBF3] text-[#166534]`;
export const noteWarn = `${note} border-[#F3D48B] bg-[#FFF8E6] text-[#92400E]`;
export const noteInfo = `${note} border-[#C9D9F9] bg-[#F1F5FE] text-[#1E3A8A]`;
