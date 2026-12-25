import React, { useState } from "react";
import { BlockType } from "@prisma/client";
import { ArrowDown, ArrowUp, BookOpen, CheckCircle2, ChevronDown, HelpCircle, Image, Lightbulb, ListChecks, Plus, Ruler, Star, Target, Trash2, Type, Youtube } from "lucide-react";
import { ContentBlockRenderer } from "@/components/lesson/ContentBlockRenderer";
import { btnOutline, btnPrimary, field, fieldLabel, selectField } from "@/components/ui/styles";
import { TEMPLATE_MARK } from "@/lib/lesson/template-mark";
import { SectionFields } from "./SectionFields";

export interface ContentBlock {
  id?: string;
  type: BlockType;
  sequenceOrder: number;
  title?: string;
  content: string;
  metadata?: string;
}

export interface ContentBlockEditorProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}

const SECTION_KINDS: { type: BlockType; label: string; icon: React.ComponentType<{ className?: string }>; desc: string }[] = [
  { type: "TEXT", label: "Text", icon: Type, desc: "Explain an idea, with math" },
  { type: "IMAGE", label: "Picture", icon: Image, desc: "A diagram or photo with a caption" },
  { type: "VIDEO", label: "Video", icon: Youtube, desc: "A YouTube video in the lesson" },
  { type: "EXAMPLE", label: "Example", icon: ListChecks, desc: "A problem solved step by step" },
  { type: "QUESTION", label: "Question", icon: HelpCircle, desc: "Answer choices with a hint" },
  { type: "INTERACTIVE", label: "Number Line", icon: Ruler, desc: "Points that learners can move" },
  { type: "HINT", label: "Hint", icon: Lightbulb, desc: "A tip that learners can open" },
  { type: "CHECKPOINT", label: "Checkpoint", icon: CheckCircle2, desc: "A quick check with answer choices" },
  { type: "PRACTICE", label: "Practice", icon: Target, desc: "A button to the practice set" },
  { type: "SUMMARY", label: "Summary", icon: Star, desc: "The key points of the lesson" },
];

const headerButton = "w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-500";

/** The sections of a lesson, in order. One section is open for editing at a time. */
export function ContentBlockEditor({ blocks, onChange }: ContentBlockEditorProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [preview, setPreview] = useState(false);

  const handleAddBlock = (type: BlockType) => {
    let defaultTitle = "";
    let defaultContent = "";
    let defaultMeta: any = {};

    // Templates are neutral on purpose: they used to be integer examples (with a valid answer key), which would have been published
    // into any lesson the teacher forgot to edit. Every template carries TEMPLATE_MARK, and a lesson with it left in cannot be published.
    switch (type) {
      case "TEXT":
        defaultTitle = "Concept Explanation";
        defaultContent = `${TEMPLATE_MARK} Explain the concept here. You can use math like $a + b$.`;
        break;
      case "IMAGE":
        defaultTitle = "Concept Illustration";
        defaultContent = `${TEMPLATE_MARK} Describe the picture for the student.`;
        defaultMeta = { url: "", alt: "Illustration", caption: "" };
        break;
      case "VIDEO":
        defaultTitle = "Video";
        defaultContent = `${TEMPLATE_MARK} Say why the student should watch this video.`;
        break;
      case "EXAMPLE":
        defaultTitle = "Worked Example";
        defaultContent = `Problem: ${TEMPLATE_MARK}\n\nSteps:\n1. ${TEMPLATE_MARK}\n\nAnswer: ${TEMPLATE_MARK}`;
        defaultMeta = { problem: TEMPLATE_MARK, steps: [TEMPLATE_MARK], answer: TEMPLATE_MARK };
        break;
      case "CHECKPOINT":
        defaultTitle = "Quick Check";
        defaultContent = TEMPLATE_MARK;
        defaultMeta = { question: TEMPLATE_MARK, options: ["", ""], correctAnswer: "", explanation: "" };
        break;
      case "QUESTION":
        defaultTitle = "Check Your Understanding";
        defaultContent = TEMPLATE_MARK;
        defaultMeta = { question: TEMPLATE_MARK, options: ["", ""], correctAnswer: "", explanation: "", hint: "" };
        break;
      case "INTERACTIVE":
        defaultTitle = "Number Line Explorer";
        defaultContent = `${TEMPLATE_MARK} Say what the student should explore on the number line.`;
        break;
      case "HINT":
        defaultTitle = "Helpful Tip";
        defaultContent = `${TEMPLATE_MARK} Give the student a helpful tip.`;
        break;
      case "PRACTICE":
        defaultTitle = "Targeted Practice";
        defaultContent = `${TEMPLATE_MARK} Tell the student what the practice covers.`;
        defaultMeta = { skillName: "", questionCount: 5, difficulty: "Mixed" };
        break;
      case "SUMMARY":
        defaultTitle = "What You Learned";
        defaultContent = `${TEMPLATE_MARK}\n• Key point 1\n• Key point 2`;
        break;
    }

    const newBlock: ContentBlock = {
      type,
      sequenceOrder: blocks.length + 1,
      title: defaultTitle,
      content: defaultContent,
      metadata: Object.keys(defaultMeta).length > 0 ? JSON.stringify(defaultMeta) : undefined,
    };

    const updated = [...blocks, newBlock];
    onChange(updated);
    setShowAddMenu(false);
    setPreview(false);
    setExpandedIndex(updated.length - 1);
  };

  const handleUpdate = (index: number, updates: Partial<ContentBlock>) => {
    const updated = [...blocks];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === blocks.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...blocks];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const reordered = updated.map((b, i) => ({ ...b, sequenceOrder: i + 1 }));
    onChange(reordered);
    // the open section stays open when it, or its neighbour, is moved
    setExpandedIndex((cur) => (cur === index ? targetIndex : cur === targetIndex ? index : cur));
  };

  const handleDelete = (index: number) => {
    if (!window.confirm(`Delete the section "${blocks[index].title || `Section ${index + 1}`}"?`)) return;
    const filtered = blocks.filter((_, i) => i !== index);
    const reordered = filtered.map((b, i) => ({ ...b, sequenceOrder: i + 1 }));
    onChange(reordered);
    setExpandedIndex(null);
  };

  const toggle = (index: number) => {
    setPreview(false);
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="space-y-3">
      {blocks.length === 0 && !showAddMenu && (
        <div className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center">
          <p className="text-[15px] font-semibold text-tuklas-topbar">No sections yet</p>
          <p className="mt-1 mb-4 text-sm text-slate-600 max-w-md mx-auto">Build the lesson from short sections: a text, a worked example, a checkpoint and a summary.</p>
          <button type="button" onClick={() => setShowAddMenu(true)} className={btnPrimary}><Plus className="w-4 h-4" />Add First Section</button>
        </div>
      )}

      {blocks.length > 0 && (
        <ol className="space-y-2.5">
          {blocks.map((block, index) => {
            const kind = SECTION_KINDS.find((b) => b.type === block.type) || SECTION_KINDS[0];
            const Icon = kind.icon;
            const isExpanded = expandedIndex === index;
            const name = block.title || `Section ${index + 1}`;
            return (
              <li key={block.id || `blk_${index}`} data-testid="lesson-section" className={`rounded-xl border bg-white ${isExpanded ? "border-tuklas-primary" : "border-[#D9E2F5]"}`}>
                <div className="flex items-center gap-1 pr-2">
                  <button type="button" onClick={() => toggle(index)} aria-expanded={isExpanded} title={isExpanded ? "Collapse" : "Expand"} className="flex-1 min-w-0 flex items-center gap-3 px-3 sm:px-3.5 py-2.5 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary">
                    <span className="w-8 h-8 rounded-full bg-[#E7EEFD] text-tuklas-primary text-sm font-bold flex items-center justify-center shrink-0">{index + 1}</span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-600"><Icon aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />{kind.label}</span>
                      <span className="block text-[15px] font-semibold text-tuklas-topbar leading-snug max-sm:line-clamp-2">{name}</span>
                    </span>
                    <ChevronDown aria-hidden="true" className={`w-[18px] h-[18px] shrink-0 text-slate-500 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </button>
                  <span className={`flex shrink-0 ${isExpanded ? "" : "max-sm:hidden"}`}>
                    <button type="button" disabled={index === 0} onClick={() => handleMove(index, "up")} aria-label={`Move ${name} up`} title="Move up" className={`${headerButton} hover:bg-[#E7EEFD] hover:text-tuklas-primary`}><ArrowUp className="w-4 h-4" /></button>
                    <button type="button" disabled={index === blocks.length - 1} onClick={() => handleMove(index, "down")} aria-label={`Move ${name} down`} title="Move down" className={`${headerButton} hover:bg-[#E7EEFD] hover:text-tuklas-primary`}><ArrowDown className="w-4 h-4" /></button>
                    <button type="button" onClick={() => handleDelete(index)} aria-label={`Delete ${name}`} title="Delete section" className={`${headerButton} hover:bg-[#FEF3F2] hover:text-[#B42318]`}><Trash2 className="w-4 h-4" /></button>
                  </span>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#E8EEFB] p-3.5 sm:p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)] gap-4">
                      <div>
                        <label htmlFor="section-type" className={fieldLabel}>Type</label>
                        <select id="section-type" value={block.type} onChange={(e) => handleUpdate(index, { type: e.target.value as BlockType })} className={selectField}>
                          {SECTION_KINDS.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="section-title" className={fieldLabel}>Section title</label>
                        <input id="section-title" type="text" maxLength={200} value={block.title || ""} onChange={(e) => handleUpdate(index, { title: e.target.value })} placeholder="e.g. 1. Introduction to the topic" className={field} />
                      </div>
                    </div>
                    <SectionFields block={block} onChange={(updates) => handleUpdate(index, updates)} />
                    <div>
                      <button type="button" onClick={() => setPreview(!preview)} aria-expanded={preview} className={btnOutline}><BookOpen className="w-4 h-4" />{preview ? "Hide the Learner View" : "Show the Learner View"}</button>
                      {preview && (
                        <div data-testid="section-preview" className="mt-3 rounded-xl border border-[#D9E2F5] bg-white p-4 sm:p-5">
                          <ContentBlockRenderer key={`${block.type}${block.metadata}`} block={{ ...block, id: block.id || "preview", lessonId: "" }} readOnly />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {blocks.length > 0 && !showAddMenu && <button type="button" onClick={() => setShowAddMenu(true)} className={`${btnOutline} w-full`}><Plus className="w-4 h-4" />Add Lesson Section</button>}

      {showAddMenu && (
        <div className="rounded-xl border border-[#D9E2F5] bg-[#F8FAFF] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="text-[15px] font-bold text-tuklas-topbar">Choose a section to add</h3>
            <button type="button" onClick={() => setShowAddMenu(false)} className="px-2 py-1.5 text-sm font-semibold text-tuklas-primary hover:underline">Cancel</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 min-[90rem]:grid-cols-3 gap-2.5">
            {SECTION_KINDS.map(({ type, label, icon: Icon, desc }) => (
              <button key={type} type="button" onClick={() => handleAddBlock(type)} className="flex items-start gap-3 rounded-xl border border-[#D9E2F5] bg-white px-3.5 py-3 text-left hover:border-tuklas-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary">
                <Icon aria-hidden="true" className="mt-0.5 w-5 h-5 shrink-0 text-tuklas-primary" />
                <span className="min-w-0"><span className="block text-sm font-bold text-tuklas-topbar">{label}</span><span className="block mt-0.5 text-sm text-slate-600 leading-snug">{desc}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
