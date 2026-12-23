import React, { useState, useEffect, useRef } from "react";
import { X, Send, Loader2, AlertCircle, ChevronDown, ChevronUp, Mic, MicOff, Volume2, VolumeX, Square } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { TutorAvatar, TutorRobot } from "@/components/ai/TutorRobot";
import { initialsOf } from "@/components/shared/shell/UserMenu";
import { useAuth } from "@/lib/auth/auth-context";
import type { TutorMessageDTO, AITutorHelpLevel, TutorInputInfo } from "@/lib/ai/types";
import { useSpeechRecognition, useSpeechSynthesis } from "@/lib/voice/use-speech";
import { toSpeechText } from "@/lib/voice/speech-text";
import type { VoiceLang } from "@/lib/voice/capabilities";

const readPref = (key: string, fallback: string): string => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};
const writePref = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable: the preference just won't persist */ }
};

export interface AITutorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  context: {
    lessonId?: string;
    lessonTitle?: string;
    skillId?: string;
    skillTitle?: string;
    questionId?: string;
    questionPrompt?: string;
    practiceSessionId?: string;
    studentAnswer?: any;
    hasFailedAttempt?: boolean;
  };
  initialHelpLevel?: AITutorHelpLevel;
  /** Part of the page on a wide screen, where it is always visible. On a smaller screen it still opens and closes. */
  docked?: boolean;
  /** A press on a tutor button elsewhere on the page. A new id opens the tutor again; `ask` is also sent for the learner. */
  request?: { id: number; ask?: string } | null;
}

const LABEL: Partial<Record<TutorMessageDTO["messageType"], string>> = {
  GUIDING_QUESTION: "Guiding Question",
  EXPLANATION: "Concept Review",
  EXAMPLE: "Worked Example",
  REDIRECT: "Guidance",
  FEEDBACK: "Feedback",
  CLARIFICATION: "Note",
};
const labelOf = (m: TutorMessageDTO) => (m.messageType === "HINT" ? `Hint${m.hintLevel ? ` Level ${m.hintLevel}` : ""}` : LABEL[m.messageType]);

const CHIPS: Array<{ level: AITutorHelpLevel; label: string }> = [
  { level: "LEVEL_1_HINT", label: "Give me a hint" },
  { level: "LEVEL_2_HINT", label: "Give a stronger hint" },
  { level: "GUIDING_QUESTION", label: "Ask me a guiding question" },
  { level: "CONCEPT_EXPLANATION", label: "Explain this topic" },
];

export function AITutorPanel({
  isOpen,
  onClose,
  context,
  initialHelpLevel = "LEVEL_1_HINT",
  docked = false,
  request = null,
}: AITutorPanelProps) {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "You";
  const [messages, setMessages] = useState<TutorMessageDTO[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentHintLevel, setCurrentHintLevel] = useState<number>(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasRequestedRef = useRef<string | null>(null);

  // ---- Voice (browser speech recognition + synthesis; only text ever leaves the browser) ----
  const [voiceLang, setVoiceLang] = useState<VoiceLang>(() => (readPref("tuklas_voice_lang", "en") === "fil" ? "fil" : "en"));
  const [speakReplies, setSpeakReplies] = useState<boolean>(() => readPref("tuklas_voice_speak", "0") === "1");
  const [handsFree, setHandsFree] = useState(false);
  const [noticeSeen, setNoticeSeen] = useState<boolean>(() => readPref("tuklas_voice_notice", "0") === "1");
  const [lastInput, setLastInput] = useState<TutorInputInfo | null>(null);
  const draftChannelRef = useRef<"voice" | "text">("text");
  const handsFreeRef = useRef(false);
  handsFreeRef.current = handsFree;
  const sendRef = useRef<(level: AITutorHelpLevel, query?: string, channel?: "voice" | "text") => void>(() => {});

  const recog = useSpeechRecognition({
    lang: voiceLang,
    onFinal: (transcript) => {
      if (handsFreeRef.current) {
        sendRef.current("LEVEL_1_HINT", transcript, "voice");
      } else {
        // Put the words in the box so the student can check and fix them before sending.
        draftChannelRef.current = "voice";
        setInputQuery(transcript);
      }
    },
  });
  const tts = useSpeechSynthesis({ lang: voiceLang });

  const toggleMic = () => {
    if (tts.speaking) tts.cancel(); // barge-in: talking over the tutor stops the tutor
    if (recog.state === "listening" || recog.state === "starting") { recog.stop(); return; }
    recog.start();
  };
  const chooseLang = (l: VoiceLang) => { setVoiceLang(l); writePref("tuklas_voice_lang", l); };
  const toggleSpeak = () => {
    const next = !speakReplies;
    setSpeakReplies(next);
    writePref("tuklas_voice_speak", next ? "1" : "0");
    if (!next) { tts.cancel(); setHandsFree(false); }
  };
  const toggleHandsFree = () => {
    const next = !handsFree;
    setHandsFree(next);
    if (next) { setSpeakReplies(true); writePref("tuklas_voice_speak", "1"); if (!tts.speaking) recog.start(); }
    else { recog.stop(); }
  };
  const speakMessage = (msg: TutorMessageDTO, andThenListen = false) => {
    const text = toSpeechText({ content: msg.content, guidingQuestion: msg.guidingQuestion });
    tts.speak(text, () => { if (andThenListen && handsFreeRef.current) recog.start(); });
  };

  // Auto-scroll messages (inside the panel only, so the page behind it stays where it is)
  useEffect(() => {
    if (!isMinimized && (messages.length > 0 || loading)) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, loading, isMinimized]);

  // Request help from server
  const requestTutorHelp = async (
    helpLevel: AITutorHelpLevel,
    query?: string,
    channel: "voice" | "text" = "text"
  ) => {
    if (loading) return;
    tts.cancel(); // sending anything silences the tutor
    setLoading(true);
    setError(null);
    setLastInput(null);

    // Optimistically add student message if it was a user query
    if (query && query.trim().length > 0) {
      const studentOptimisticMsg: TutorMessageDTO = {
        id: `temp_${Date.now()}`,
        role: "STUDENT",
        content: query.trim(),
        messageType: "QUESTION",
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, studentOptimisticMsg]);
      setInputQuery("");
    }

    try {
      const token = localStorage.getItem("tuklas_token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers,
        body: JSON.stringify({
          conversationId,
          lessonId: context.lessonId,
          skillId: context.skillId,
          questionId: context.questionId,
          practiceSessionId: context.practiceSessionId,
          studentQuery: query,
          inputChannel: query ? channel : undefined,
          helpLevel,
          studentAnswer: context.studentAnswer,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to receive tutor guidance.");
      }

      if (json.data) {
        setConversationId(json.data.conversationId);
        setMessages((prev) => [...prev, json.data.message]);
        if (json.data.input && json.data.input.understoodAs) setLastInput(json.data.input);
        if (speakReplies && tts.available) speakMessage(json.data.message, true);
        if (json.data.message.hintLevel) {
          setCurrentHintLevel(json.data.message.hintLevel);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "The AI Tutor is temporarily unavailable.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  sendRef.current = (level, q, ch) => { requestTutorHelp(level, q, ch ?? "text"); };

  // A tutor button elsewhere on the page was pressed.
  useEffect(() => {
    if (!request) return;
    setIsMinimized(false);
    if (request.ask) {
      hasRequestedRef.current = `${context.questionId || "general"}_true`; // this takes the place of the opening help
      requestTutorHelp("LEVEL_1_HINT", request.ask);
    }
    if (window.matchMedia("(min-width: 1280px)").matches) inputRef.current?.focus({ preventScroll: true });
  }, [request?.id]);

  // If opened fresh and no messages, automatically request a Level 1 Hint once
  useEffect(() => {
    const key = `${context.questionId || "general"}_${isOpen}`;
    if (isOpen && messages.length === 0 && !loading && !error && hasRequestedRef.current !== key) {
      hasRequestedRef.current = key;
      requestTutorHelp(initialHelpLevel);
    }
  }, [isOpen, context.questionId]);

  if (!isOpen && !docked) return null;

  const voiceReady = recog.support.recognition && tts.available;
  const listening = recog.state === "listening";
  const lastStudent = messages.map((m) => m.role).lastIndexOf("STUDENT");
  const headerButton = "w-8 h-8 rounded-full flex items-center justify-center text-white border border-white/25 bg-white/10 hover:bg-white/20";

  return (
    <section
      aria-label="AI tutor"
      className={`fixed z-50 inset-x-3 bottom-[76px] sm:left-auto sm:right-4 sm:w-[420px] lg:bottom-4 ${isMinimized ? "" : "h-[600px] max-h-[calc(100dvh-148px)] lg:max-h-[85vh]"} flex flex-col bg-white rounded-2xl border border-[#C9D3EA] shadow-2xl overflow-hidden ${
        docked ? `xl:static xl:z-auto xl:w-full xl:h-full xl:max-h-none xl:border-[#D9E2F5] xl:shadow-card ${isOpen ? "" : "max-xl:hidden"}` : ""
      }`}
      onKeyDown={(e) => { if (e.key === "Escape") { tts.cancel(); recog.stop(); setHandsFree(false); } }}
    >
      {/* Header */}
      <div className={`relative shrink-0 bg-tuklas-primary text-white flex items-center gap-3 px-4 ${isMinimized ? "py-2" : "py-3"} ${docked ? "xl:py-4 min-[1600px]:gap-4 min-[1600px]:px-5" : ""}`}>
        <TutorRobot className={`${isMinimized ? "h-9" : "h-[64px]"} w-auto shrink-0 ${docked ? "xl:h-[76px] min-[1600px]:h-[86px]" : ""}`} />
        <div className="min-w-0 flex-1">
          <h3 className={`font-bold text-[17px] xl:text-[19px] leading-tight pr-14 ${docked ? "xl:pr-0" : ""}`}>Tuklas AI Tutor</h3>
          <div className={isMinimized ? (docked ? "hidden xl:block" : "hidden") : ""}>
            <p className="text-[13px] min-[1600px]:text-sm text-blue-100 leading-snug mt-0.5">Guiding you step-by-step • Taglish enabled</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {voiceReady ? (
                <button
                  type="button"
                  onClick={toggleHandsFree}
                  aria-pressed={handsFree}
                  data-testid="handsfree-toggle"
                  title="Talk with the tutor without pressing Send"
                  className={`inline-flex items-center gap-1.5 h-8 pl-2.5 pr-3.5 rounded-full border text-[13px] font-semibold ${handsFree ? "bg-white text-tuklas-primary border-white" : "bg-white/10 border-white/25 hover:bg-white/20"}`}
                >
                  <Mic className="w-4 h-4" />
                  Voice Mode ({handsFree ? "On" : "Off"})
                </button>
              ) : (
                <span title={recog.support.recognitionProblem ?? "This browser cannot read replies aloud."} className="inline-flex items-center gap-1.5 h-8 pl-2.5 pr-3.5 rounded-full border border-white/20 bg-white/5 text-[13px] font-semibold text-blue-100">
                  <MicOff className="w-4 h-4" />
                  Voice Mode (Not in this browser)
                </span>
              )}
              {tts.available && (
                <button
                  type="button"
                  onClick={toggleSpeak}
                  aria-pressed={speakReplies}
                  data-testid="speak-toggle"
                  aria-label="Read replies aloud"
                  title={speakReplies ? "Reading replies aloud: on" : "Read replies aloud: off"}
                  className={speakReplies ? `${headerButton} bg-white! text-tuklas-primary!` : headerButton}
                >
                  {speakReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>
        <div className={`absolute top-2 right-2.5 flex items-center gap-1 ${docked ? "xl:hidden" : ""}`}>
          <button type="button" onClick={() => setIsMinimized(!isMinimized)} className="p-1 rounded-lg text-blue-100 hover:text-white hover:bg-white/15" title={isMinimized ? "Expand" : "Minimize"} aria-label={isMinimized ? "Expand the tutor" : "Minimize the tutor"}>
            {isMinimized ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => { tts.cancel(); recog.stop(); setHandsFree(false); onClose(); }}
            className="p-1 rounded-lg text-blue-100 hover:text-white hover:bg-white/15"
            title="Close"
            aria-label="Close the tutor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className={isMinimized ? (docked ? "hidden xl:contents" : "hidden") : "contents"}>
        {/* Messages */}
        <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-5">
          <div className="flex gap-2.5">
            <TutorAvatar />
            <div className="min-w-0 max-w-[88%]">
              <p className="text-sm font-semibold text-tuklas-topbar mb-1">AI Tutor</p>
              <div className="rounded-2xl rounded-tl-xs bg-[#F0F2FA] px-3.5 py-2.5 text-[15px] leading-relaxed text-slate-800">
                Hi {firstName}! {context.skillTitle || context.lessonTitle ? <>I can help you with “{context.skillTitle || context.lessonTitle}.” </> : "How can I help you? "}
                I give hints and questions, not the final answer. You can ask in English or Taglish.
              </div>
            </div>
          </div>

          {messages.map((msg, i) => {
            const isStudent = msg.role === "STUDENT";
            const label = isStudent ? null : labelOf(msg);
            return (
              <div key={msg.id || i} className={`flex gap-2.5 ${isStudent ? "flex-row-reverse" : ""}`}>
                {isStudent ? (
                  <span aria-hidden="true" className="w-9 h-9 rounded-full shrink-0 bg-[#CFDEFC] text-tuklas-primary text-xs font-bold flex items-center justify-center">{initialsOf(user?.name)}</span>
                ) : (
                  <TutorAvatar />
                )}
                <div className={`min-w-0 max-w-[88%] flex flex-col ${isStudent ? "items-end" : "items-start"}`}>
                  <p className="text-sm font-semibold text-tuklas-topbar mb-1">
                    {isStudent ? firstName : "AI Tutor"}
                    {label && <span className="font-medium text-xs text-slate-500"> • {label}</span>}
                  </p>
                  <div className={`max-w-full rounded-2xl px-3.5 py-2.5 text-[15px] ${isStudent ? "bg-[#DDE9FE] rounded-tr-xs" : "bg-[#F0F2FA] rounded-tl-xs rounded-bl-2xl"}`}>
                    <MathText content={msg.content} className={isStudent ? "text-tuklas-topbar" : "text-slate-800"} />

                    {!isStudent && msg.guidingQuestion && (
                      <div className="mt-2.5 rounded-xl bg-white border border-[#D5E0F8] px-3 py-2 text-sm">
                        <span className="block font-bold text-tuklas-primary">Think about:</span>
                        <MathText content={msg.guidingQuestion} className="text-tuklas-topbar font-medium" />
                      </div>
                    )}

                    {!isStudent && msg.encouragement && <p className="mt-2 text-sm font-semibold text-tuklas-primary">{msg.encouragement}</p>}

                    {!isStudent && msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Sources">
                        {msg.citations.map((c) => (
                          <span key={c.sourceId} className="text-xs font-medium px-2 py-0.5 rounded-full bg-white text-slate-600 border border-[#D5DDEE]" title={`${c.title} - ${c.sectionLabel}`}>
                            Source: {c.title} &middot; {c.sectionLabel}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-1 px-1 flex items-center gap-3 text-xs text-slate-500">
                    <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    {!isStudent && tts.available && (
                      <button
                        type="button"
                        onClick={() => (tts.speaking ? tts.cancel() : speakMessage(msg))}
                        aria-label={tts.speaking ? "Stop reading aloud" : "Read this reply aloud"}
                        className="inline-flex items-center gap-1 py-1 font-semibold text-tuklas-primary hover:underline"
                      >
                        {tts.speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{tts.speaking ? "Stop" : "Listen"}</span>
                      </button>
                    )}
                  </div>
                  {isStudent && lastInput?.understoodAs && i === lastStudent && (
                    <span data-testid="heard-as" className="text-xs text-slate-500 px-1">
                      Understood as <span className="font-mono">{lastInput.understoodAs}</span>
                      {lastInput.uncertain ? " (please check this is what you meant)" : ""}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2.5">
              <TutorAvatar />
              <p role="status" className="flex items-center gap-2 rounded-2xl rounded-tl-xs bg-[#F0F2FA] px-3.5 py-2.5 text-sm text-slate-600">
                <Loader2 className="w-4 h-4 text-tuklas-primary animate-spin" />
                Tuklas AI is thinking...
              </p>
            </div>
          )}

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p>{error}</p>
                <button type="button" onClick={() => requestTutorHelp("LEVEL_1_HINT")} className="font-bold underline mt-1">Try again</button>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-[#E3E9F6] px-4 pb-3 pt-2">
          {/* Voice status (screen readers are told about every change), and the language to speak in */}
          <div className="flex items-start justify-between gap-3 mb-1.5">
          <div aria-live="polite" data-testid="voice-status" className="text-xs leading-[18px] pt-1 min-w-0 flex-1">
            {listening && (
              <span className="text-tuklas-primary font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
                Listening{recog.interim ? `: ${recog.interim}` : "... speak now"}
              </span>
            )}
            {recog.state === "starting" && <span className="text-slate-500">Starting the microphone...</span>}
            {recog.state === "processing" && <span className="text-slate-500">Got it.</span>}
            {tts.speaking && recog.state === "idle" && <span className="text-tuklas-primary">Speaking... tap the microphone to interrupt.</span>}
            {recog.state === "idle" && !tts.speaking && recog.problem && <span className="text-amber-700">{recog.problem}</span>}
            {recog.state === "idle" && !tts.speaking && !recog.problem && inputQuery && draftChannelRef.current === "voice" && (
              <span className="text-slate-600">Check what I heard, fix it if needed, then press Send.</span>
            )}
          </div>
          {recog.support.recognition && (
            <label className="shrink-0 flex items-center gap-1 text-xs text-slate-500">
              Speak in
              <select
                value={voiceLang}
                onChange={(e) => chooseLang(e.target.value as VoiceLang)}
                data-testid="voice-lang"
                className="h-7 rounded-md bg-transparent font-semibold text-tuklas-primary hover:bg-[#F1F5FD]"
              >
                <option value="en">English</option>
                <option value="fil">Filipino</option>
              </select>
            </label>
          )}
          </div>

          {recog.support.recognition && !noticeSeen && (
            <div data-testid="voice-notice" className="mb-2 p-2.5 rounded-lg bg-[#F5F8FF] border border-[#D9E2F5] text-xs text-slate-600 flex items-start gap-2">
              <span className="flex-1">Voice uses your browser's speech service to turn your voice into text. Tuklas AI receives and saves only the text, never the recording.</span>
              <button type="button" onClick={() => { setNoticeSeen(true); writePref("tuklas_voice_notice", "1"); }} className="px-2 py-1 -my-1 font-bold text-tuklas-primary shrink-0">OK</button>
            </div>
          )}

          {/* Chat input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (inputQuery.trim().length > 0 && !loading) {
                const ch = draftChannelRef.current;
                draftChannelRef.current = "text";
                recog.stop();
                requestTutorHelp("LEVEL_1_HINT", inputQuery, ch);
              }
            }}
            className="flex items-center gap-1 h-12 rounded-xl border border-[#BFCBE6] bg-white pl-3.5 pr-1.5 focus-within:border-tuklas-primary focus-within:ring-2 focus-within:ring-tuklas-primary/20"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputQuery}
              onChange={(e) => { draftChannelRef.current = "text"; if (tts.speaking) tts.cancel(); setInputQuery(e.target.value); }}
              placeholder={listening ? "Listening..." : "Ask Tuklas AI Tutor... (English or Taglish)"}
              aria-label="Message to the tutor"
              maxLength={1000}
              disabled={loading}
              className="flex-1 min-w-0 h-full bg-transparent text-[15px] outline-none placeholder:text-slate-500 placeholder:text-[13px] min-[1600px]:placeholder:text-sm placeholder-shown:text-ellipsis disabled:opacity-60"
            />
            {recog.support.recognition ? (
              <button
                type="button"
                onClick={toggleMic}
                disabled={loading || recog.blocked}
                aria-label={listening ? "Stop listening" : tts.speaking ? "Interrupt the tutor and speak" : "Speak your answer"}
                aria-pressed={listening}
                data-testid="mic-button"
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 disabled:opacity-40 ${listening ? "bg-red-50 text-red-600" : "text-slate-600 hover:bg-slate-100"}`}
              >
                {recog.blocked ? <MicOff className="w-5 h-5" /> : listening ? <Square className="w-4 h-4" /> : <Mic className="w-5 h-5" />}
              </button>
            ) : (
              <span data-testid="voice-unavailable" className="sr-only">{recog.support.recognitionProblem}</span>
            )}
            <button
              type="submit"
              disabled={loading || inputQuery.trim().length === 0}
              aria-label="Send"
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white bg-tuklas-primary hover:bg-tuklas-primary-hover disabled:bg-[#A9B4CC]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-[18px] h-[18px]" />}
            </button>
          </form>

          {/* Quick requests */}
          <div className="mt-2.5 -mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
            {CHIPS.map((c) => (
              <button
                key={c.level}
                type="button"
                disabled={loading}
                onClick={() => requestTutorHelp(c.level)}
                className="shrink-0 h-8 px-3.5 rounded-full border border-[#C9D3EA] bg-white text-[13px] font-medium text-tuklas-topbar hover:bg-[#F5F8FF] hover:border-tuklas-primary disabled:opacity-50"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
