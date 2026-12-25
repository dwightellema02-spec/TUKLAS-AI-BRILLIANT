import React, { ReactNode, useState } from "react";
import { ArrowRightLeft, ClipboardList, Download, FileDown, Gauge, ListChecks } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { Switch } from "@/components/ui/Switch";
import { btnOutline, btnPrimary, noteError, noteWarn } from "@/components/ui/styles";
import { downloadFile } from "@/lib/api/download";
import { comparisonQuery } from "@/lib/teacher/comparison";

/** The column names as they are in the files, with what they hold. Kept honest: a column that the app does not fill in yet says so. */
const COLUMNS: Array<[string, string]> = [
  ["student_id", "The learner's code. The student_name column stays empty in a coded file."],
  ["correct", "1 is right and 0 is wrong."],
  ["level: INSUFFICIENT_EVIDENCE", "Too few answers to measure. The value is 0 only to fill the cell, so leave these rows out of any average."],
  ["hint_used", "1 when the learner asked for help on the question after that answer. Help asked for before the first answer is not counted."],
  ["time_taken_ms", "Not recorded yet, so it is always 0."],
  ["mistake_category", "Not filled in yet, so it is always NONE. The kinds of mistakes are counted on this page."],
];

function FileCard({ icon, title, text, button, name, url, blocked, primary = false }: { icon: ReactNode; title: string; text: string; button?: string; name: string; url: string; blocked?: string; primary?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => { setBusy(true); setError(null); setError(await downloadFile(url, name)); setBusy(false); };
  return (
    <li className="flex flex-col rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-4 min-w-0">
      <h3 className="flex items-center gap-2.5 text-[15px] font-semibold text-tuklas-topbar leading-snug">
        <span aria-hidden="true" className="shrink-0 w-9 h-9 rounded-lg bg-[#DDE9FE] text-tuklas-primary flex items-center justify-center [&>svg]:w-5 [&>svg]:h-5">{icon}</span>
        {title}
      </h3>
      <p className="mt-2.5 flex-1 text-sm text-slate-700 leading-relaxed">{text}</p>
      {blocked && <p className="mt-2 text-[13px] font-medium text-[#92400E]">{blocked}</p>}
      <button type="button" onClick={save} disabled={busy || !!blocked} className={`${primary ? btnPrimary : btnOutline} w-full mt-3.5`}><Download className="w-4 h-4 shrink-0" />{busy ? "Preparing..." : button ?? "Download CSV"}<span className="sr-only">: {title}</span></button>
      {error && <p role="alert" className={`${noteError} mt-2.5`}>{error}</p>}
    </li>
  );
}

/** The files for a study. They hold a code in place of each learner's name, unless the teacher turns names on. */
export function DataFiles({ classId, rmaClassId, who, pre, post, total, most, className = "" }: {
  classId: string;
  /** The class whose RMA sheet can be made. Empty when no single class is meant. */
  rmaClassId: string;
  /** Whose answers the files hold, for example "Grade 7 - Rizal (30 learners)". */
  who: string;
  pre: string;
  post: string;
  total: number | null;
  /** The measures file holds at most this many learners. */
  most: number;
  className?: string;
}) {
  const [names, setNames] = useState(false);
  const query = new URLSearchParams({ ...(classId ? { classroomId: classId } : {}), ...(names ? { identified: "true" } : {}) }).toString();
  return (
    <Panel icon={<FileDown />} title={names ? "Data Files With Names" : "Coded Data Files"} className={className} testId="data-files">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-x-8 gap-y-3">
        <p className="text-[15px] text-slate-700 leading-relaxed max-w-3xl">{!names && <>Each learner has one code, such as <span className="whitespace-nowrap">S-4f2a91c07b</span>, in place of a name. The code is the same in every file and in the RMA sheet, so you can match them. </>}<span className="block sm:inline">The files hold: <strong className="font-semibold text-tuklas-topbar">{who}</strong>.</span></p>
        <Switch label="Include learner names" checked={names} onChange={setNames} className="shrink-0" />
      </div>
      {names && <p role="status" className={`${noteWarn} mt-3`}>The first two files will now show real names and account numbers. Each of these downloads is written in the audit log. Use the coded files for your study, and do not share the files with names.</p>}

      <ul className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <FileCard primary icon={<ListChecks />} title="All Answers" text="One row for each answer: the question, the skill, right or wrong, and the date and time." url={`/api/teacher/research/export/attempts.csv?${query}`} name="tuklas_question_attempts.csv" />
        <FileCard icon={<Gauge />} title="Learning Measures" text="Four rows for each learner: accuracy, understanding, application and consistency." url={`/api/teacher/research/export/metrics.csv?${query}`} name="tuklas_research_metrics.csv" />
        <FileCard icon={<ArrowRightLeft />} title="Pre-Test and Post-Test" text="The two averages and the difference for the whole group. It never holds names." blocked={pre && post ? undefined : "Choose the two tests below first."} url={`/api/teacher/research/export/comparison.csv?${comparisonQuery(classId || null, pre, post)}`} name="tuklas_pre_post_comparison.csv" />
        <FileCard icon={<ClipboardList />} title="RMA Recording Sheet" text="BOSY and EOSY scores and levels, one row for each learner of a class. It never holds names." blocked={rmaClassId ? undefined : "Choose one class at the top of this page first."} url={`/api/teacher/classes/${rmaClassId}/rma/export`} name="rma-results.csv" />
      </ul>
      {total !== null && total > most && <p className={`${noteWarn} mt-3.5`}>The Learning Measures file holds {most} learners at most, and you have {total}. Choose one class at a time to get all of them.</p>}

      <details className="mt-3.5 text-sm text-slate-700">
        <summary className="cursor-pointer w-fit py-1 font-semibold text-tuklas-accent-blue hover:underline">What the columns mean</summary>
        <dl className="mt-2 rounded-xl border border-[#D9E2F5] divide-y divide-[#E8EEFB]">
          {COLUMNS.map(([column, meaning]) => (
            <div key={column} className="px-4 py-2.5 sm:grid sm:grid-cols-[250px_minmax(0,1fr)] sm:gap-4">
              <dt><code className="rounded bg-[#EEF1FE] px-1.5 py-0.5 text-[13px] font-medium text-tuklas-topbar break-words">{column}</code></dt>
              <dd className="mt-1 sm:mt-0 leading-relaxed">{meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Panel>
  );
}
