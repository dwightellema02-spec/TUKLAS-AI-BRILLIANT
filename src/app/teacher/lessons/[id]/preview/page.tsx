import React, { useState, useEffect } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Layers, Pencil } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { ContentBlockRenderer, LessonContentBlockData } from "@/components/lesson/ContentBlockRenderer";
import { StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { YouTubeVideo } from "@/components/video/YouTubeVideo";
import { gradeChoiceAnswer } from "@/lib/lesson/block-grading";
import { isQuestion, sectionType } from "@/lib/lessons/section-types";

export interface TeacherLessonPreviewPageProps {
  lessonId: string;
  onNavigate?: (path: string) => void;
}

const CARD = "bg-white rounded-2xl border border-[#D9E2F5] shadow-card min-w-0";

/** A lesson the way learners see it, for its teacher. It opens for drafts too, no lesson is locked, and nothing is recorded. */
export default function TeacherLessonPreviewPage({
  lessonId,
  onNavigate,
}: TeacherLessonPreviewPageProps) {
  const { user } = useAuth();
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"step" | "scroll">("step");
  const [attempts, setAttempts] = useState<Record<string, { answer: string; isCorrect: boolean; feedback?: string }>>({});

  const handleNav = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.pathname = path;
  };

  useEffect(() => {
    async function fetchLesson() {
      setLoading(true);
      try {
        const res = await fetch(`/api/lessons/${lessonId}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "The lesson could not be opened.");
        } else {
          setLesson(data.data);
        }
      } catch {
        setError("The lesson could not be opened. Check the internet connection, then try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchLesson();
  }, [lessonId]);

  if (loading) return <PageState loading title="Opening the lesson…" />;
  if (error || !lesson) return <PageState icon={<BookOpen />} title="Lesson not found" text={error ?? undefined} action={<button type="button" onClick={() => handleNav("/teacher/lessons")} className={btnPrimary}>Go to Lessons</button>} />;

  const blocks: LessonContentBlockData[] = lesson.contentBlocks || [];
  const totalBlocks = blocks.length;
  const currentBlock = blocks[activeSectionIndex];
  const mine = user?.role === "ADMIN" || !lesson.authorId || lesson.authorId === user?.id;
  const attachedVideo = lesson.resources?.find((r: any) => r.type === "YOUTUBE") || (lesson.videoUrl ? { youtubeId: lesson.videoUrl, title: lesson.title, url: lesson.videoUrl } : null);
  const quizNumbers = new Map(blocks.filter((b) => isQuestion(b.type)).map((b, i) => [b.id, i + 1]));

  const goTo = (index: number) => {
    setActiveSectionIndex(index);
    if (viewMode === "scroll") document.getElementById(`section-${index}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  /** Checks an answer with the same rules as the server does for learners, but keeps it on this page only. */
  const checkAnswer = async (block: LessonContentBlockData, answer: string) => {
    const graded = gradeChoiceAnswer(block, answer);
    if (graded.ok === false) throw new Error(graded.error);
    setAttempts((cur) => ({ ...cur, [block.id]: { answer, isCorrect: graded.isCorrect, feedback: graded.feedback } }));
    return graded;
  };
  const card = (block: LessonContentBlockData, index: number, buttons?: React.ReactNode) => (
    <section key={block.id || index} id={`section-${index}`} aria-label={`Section ${index + 1} of ${totalBlocks}`} className={`${CARD} scroll-mt-24`}>
      <p className="px-4 sm:px-6 py-3 border-b border-[#E8EEFB] text-[15px] font-semibold text-slate-600">Section {index + 1} of {totalBlocks}: {sectionType(block.type).name}</p>
      <div className="p-4 sm:p-6">
        <ContentBlockRenderer block={block} quizNumber={quizNumbers.get(block.id)} previousAttempt={attempts[block.id]} onSubmitAnswer={(_, answer) => checkAnswer(block, answer)} onNavigate={handleNav} />
      </div>
      {buttons}
    </section>
  );
  const viewButton = (mode: "step" | "scroll", label: string) => (
    <button type="button" onClick={() => setViewMode(mode)} aria-pressed={viewMode === mode} className={`h-8 px-3 rounded-md text-sm font-semibold whitespace-nowrap ${viewMode === mode ? "bg-white text-tuklas-primary shadow-sm" : "text-slate-600 hover:text-tuklas-topbar"}`}>{label}</button>
  );

  return (
    <StaffPage>
      <StaffHead
        crumbs={[{ label: "Dashboard", path: "/teacher" }, { label: "Lessons", path: "/teacher/lessons" }, { label: "View as Learner" }]}
        onNavigate={handleNav}
        title={lesson.title}
        beside={<StatusPill status={lesson.status} />}
        text="This is what learners see. You can answer the questions here to test them. Your answers are not saved."
        actions={
          <>
            <div role="group" aria-label="How to show the lesson" className="flex p-1 rounded-lg bg-[#DFE7FA]">
              {viewButton("step", "Step-by-Step")}
              {viewButton("scroll", "Full View")}
            </div>
            {mine && <button type="button" onClick={() => handleNav(`/teacher/lessons/${lessonId}/edit`)} className={btnOutline}><Pencil className="w-4 h-4" /><span>Edit<span className="max-sm:sr-only"> Lesson</span></span></button>}
          </>
        }
      />

      <div className="mt-4 xl:mt-5 grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <div className="space-y-4 xl:space-y-5 min-w-0">
          {!currentBlock ? (
            <p className={`${CARD} px-4 py-12 text-center text-[15px] text-slate-600`}>This lesson has no sections yet.</p>
          ) : viewMode === "scroll" ? (
            blocks.map((block, index) => card(block, index))
          ) : (
            card(
              currentBlock,
              activeSectionIndex,
              <div className="border-t border-[#E8EEFB] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                <button type="button" disabled={activeSectionIndex === 0} onClick={() => goTo(activeSectionIndex - 1)} className={btnOutline}><ChevronLeft className="w-4 h-4" />Previous</button>
                <button type="button" disabled={activeSectionIndex === totalBlocks - 1} onClick={() => goTo(activeSectionIndex + 1)} className={btnPrimary}>Next Section<ChevronRight className="w-4 h-4" /></button>
              </div>
            )
          )}
        </div>

        <div className="space-y-4 xl:space-y-5 min-w-0">
          {attachedVideo && (
            <YouTubeVideo videoId={attachedVideo.youtubeId} url={attachedVideo.url} title={attachedVideo.title || lesson.title} heading="Lesson Video" description={attachedVideo.notes} />
          )}
          {totalBlocks > 0 && (
            <Panel icon={<Layers />} title={`Lesson Sections (${totalBlocks})`}>
              <ol className="-mx-1.5 space-y-0.5">
                {blocks.map((block, index) => {
                  const active = viewMode === "step" && index === activeSectionIndex;
                  return (
                    <li key={block.id || index}>
                      <button type="button" onClick={() => goTo(index)} aria-current={active ? "step" : undefined} className={`w-full flex items-center gap-3 rounded-xl border px-2.5 py-2 text-left ${active ? "bg-[#EAF1FE] border-[#A9C3F7]" : "border-transparent hover:bg-[#F5F8FF]"}`}>
                        <span aria-hidden="true" className={`w-7 h-7 rounded-full text-[13px] font-bold flex items-center justify-center shrink-0 ${active ? "bg-tuklas-primary text-white" : "bg-[#E7EEFD] text-tuklas-primary"}`}>{index + 1}</span>
                        <span className="min-w-0"><span className="block text-sm font-semibold text-tuklas-topbar leading-snug">{block.title || sectionType(block.type).name}</span>{block.title && <span className="block text-[13px] text-slate-600">{sectionType(block.type).name}</span>}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          )}
        </div>
      </div>
    </StaffPage>
  );
}
