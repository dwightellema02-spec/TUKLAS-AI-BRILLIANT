import { useEffect, useRef, useState } from "react";
import { authFetch } from "@/lib/auth/auth-context";
import type { AITutorHelpLevel } from "@/lib/ai/types";

export interface Hint {
  text: string;
  question?: string;
}

/** What each hint asks the tutor for: first the main idea, then a clue, then a stronger clue. */
const LEVELS: AITutorHelpLevel[] = ["CONCEPT_EXPLANATION", "LEVEL_2_HINT", "LEVEL_2_HINT"];

/** The hints of one practice question. They come from the AI tutor one at a time, in a conversation of their own, and never hold the answer. */
export function useHints({ questionId, lessonId, practiceSessionId, max }: { questionId?: string; lessonId?: string | null; practiceSessionId?: string; max: number }) {
  const [hints, setHints] = useState<Hint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conversation = useRef<string | undefined>(undefined);
  const showing = useRef(questionId);
  const total = Math.max(1, Math.min(LEVELS.length, max));

  useEffect(() => {
    showing.current = questionId;
    conversation.current = undefined;
    setHints([]);
    setLoading(false);
    setError(null);
  }, [questionId]);

  const ask = async () => {
    if (loading || hints.length >= total || !questionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: conversation.current, lessonId: lessonId ?? undefined, questionId, practiceSessionId, helpLevel: LEVELS[hints.length] }),
      });
      const json = await res.json();
      if (showing.current !== questionId) return; // the learner has gone on to another question
      if (!res.ok || !json.data?.message) throw new Error(json.error || "The hint could not be loaded. Please try again.");
      conversation.current = json.data.conversationId;
      const { content, guidingQuestion } = json.data.message;
      setHints((list) => [...list, { text: content, question: guidingQuestion || undefined }]);
    } catch (e) {
      if (showing.current === questionId) setError(e instanceof Error ? e.message : "The hint could not be loaded. Please try again.");
    } finally {
      if (showing.current === questionId) setLoading(false);
    }
  };

  return { hints, loading, error, total, left: total - hints.length, ask };
}
