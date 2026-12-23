import React, { useState } from "react";
import { ArrowRight, Loader2, Send } from "lucide-react";
import { TutorRobot } from "@/components/ai/TutorRobot";
import { Dialog } from "@/components/ui/Dialog";
import { MathText } from "@/components/ui/MathText";
import { btnPrimary, field, noteError } from "@/components/ui/styles";

export interface TeacherAIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId?: string;
  className?: string;
}

const QUICK_PROMPTS = [
  "Which skills are most difficult for my class?",
  "Which students may need additional support?",
  "Summarize the common mistakes in this class",
  "What lesson should I review next based on current mastery?",
];

/** Answers a teacher's questions from the records of their own classes. */
export function TeacherAIAssistantModal({ isOpen, onClose, classId, className }: TeacherAIAssistantModalProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuery = async (queryText: string) => {
    if (!queryText.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch("/api/teacher/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: queryText, classId }),
      });

      if (!res.ok) {
        throw new Error("Assistant inquiry failed");
      }

      const json = await res.json();
      setResponse(json.data);
    } catch (err: unknown) {
      setError("Your question could not be answered. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      wide
      title={<span className="flex items-center gap-3"><TutorRobot className="w-11 h-11 shrink-0" />Teacher AI Assistant</span>}
      text={`Answers come from the records of ${className || "your own classes"}. Check them before you act on them.`}
      onClose={onClose}
      footer={
        <form onSubmit={(e) => { e.preventDefault(); handleQuery(prompt); }} className="w-full flex items-center gap-2.5">
          <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Your question" placeholder="Ask about class mastery, difficult skills or specific learners" className={`${field} flex-1`} />
          <button type="submit" disabled={loading || !prompt.trim()} className={`${btnPrimary} shrink-0`}><Send className="w-4 h-4" />Ask</button>
        </form>
      }
    >
      <p className="text-sm font-semibold text-tuklas-topbar">Common questions</p>
      <div className="mt-2 grid sm:grid-cols-2 gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button key={q} type="button" disabled={loading} onClick={() => { setPrompt(q); handleQuery(q); }} className="flex items-center justify-between gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] text-left text-sm font-medium text-tuklas-topbar leading-snug hover:border-tuklas-primary hover:text-tuklas-primary disabled:opacity-60">
            {q}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0 text-slate-500" />
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {loading && <p className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] px-4 py-7 text-sm font-medium text-tuklas-topbar"><Loader2 className="w-5 h-5 animate-spin text-tuklas-primary" />Reading your class records...</p>}
        {error && <p role="alert" className={`${noteError} mt-4`}>{error}</p>}
        {response && (
          <div className="mt-4 rounded-xl border border-[#C9D9F9] bg-[#F1F5FE] px-4 py-3.5">
            <p className="text-sm font-bold text-tuklas-topbar">Answer</p>
            <MathText content={response.answer} className="mt-1 text-[15px] text-slate-800" />
            {response.suggestedActions?.length > 0 && (
              <>
                <p className="mt-3.5 pt-3 border-t border-[#D5E1FA] text-sm font-bold text-tuklas-topbar">What you can do next</p>
                <ul className="mt-1 list-disc pl-5 space-y-1 text-[15px] text-slate-800 leading-snug marker:text-tuklas-primary">
                  {response.suggestedActions.map((a: string, i: number) => <li key={i}>{a}</li>)}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
