import React, { ReactNode, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ChoiceList } from "@/components/teacher/questions/ChoiceList";
import { btnOutline, field, fieldLabel, noteWarn, textarea } from "@/components/ui/styles";
import { normalizeAnswer } from "@/lib/lesson/block-grading";
import { exampleText, readExample, stepText, WorkedExample } from "@/lib/lesson/example";
import type { ContentBlock } from "./ContentBlockEditor";

type Change = (updates: Partial<ContentBlock>) => void;
type Meta = Record<string, any>;

export function metaOf(block: ContentBlock): Meta {
  try {
    const v = JSON.parse(block.metadata || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

const grow = `${textarea} field-sizing-content`;
const MathTip = () => <>Put math between dollar signs, for example <code className="rounded bg-[#EEF1FE] px-1.5 py-0.5 text-[13px] font-medium text-tuklas-topbar">{"$\\frac{3}{4}$"}</code>.</>;

function Field({ id, label, tip, children }: { id: string; label: string; tip?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>{label}</label>
      {children}
      {tip && <p className="mt-1.5 text-sm text-slate-600">{tip}</p>}
    </div>
  );
}

/** The section's own text (`content`). */
function TextField({ block, onChange, label, placeholder, rows, tip = <MathTip /> }: { block: ContentBlock; onChange: Change; label: string; placeholder: string; rows: number; tip?: ReactNode }) {
  return <Field id="section-text" label={label} tip={tip}><textarea id="section-text" rows={rows} value={block.content} onChange={(e) => onChange({ content: e.target.value })} placeholder={placeholder} className={textarea} /></Field>;
}

/** Problem, steps and answer. Learners see the structured data, so both it and the plain text are written on every change. */
function ExampleFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  const read = readExample(block.content, block.metadata);
  const example: WorkedExample = { ...read, steps: read.steps.length > 0 ? read.steps.map(stepText) : [""] };
  const change = (part: Partial<WorkedExample>) => {
    const next = { ...example, ...part };
    onChange({ content: exampleText(next), metadata: JSON.stringify({ ...metaOf(block), ...next, steps: next.steps }) });
  };
  const { steps } = example;
  return (
    <>
      <Field id="example-problem" label="Problem" tip={<MathTip />}><textarea id="example-problem" rows={2} value={example.problem} onChange={(e) => change({ problem: e.target.value })} className={grow} /></Field>
      <fieldset>
        <legend className={fieldLabel}>Steps</legend>
        <ol className="space-y-2.5">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-2 w-7 h-7 rounded-full bg-[#E7EEFD] text-tuklas-primary text-[13px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <textarea aria-label={`Step ${i + 1}`} rows={1} value={step} onChange={(e) => change({ steps: steps.map((s, x) => (x === i ? e.target.value : s)) })} className={`${grow} flex-1 min-w-0`} />
              {steps.length > 1 && <button type="button" onClick={() => change({ steps: steps.filter((_, x) => x !== i) })} aria-label={`Remove step ${i + 1}`} title="Remove step" className="shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#FEF3F2] hover:text-[#B42318]"><Trash2 className="w-[18px] h-[18px]" /></button>}
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => change({ steps: [...steps, ""] })} className={`${btnOutline} mt-2.5`}><Plus className="w-4 h-4" />Add Step</button>
      </fieldset>
      <Field id="example-answer" label="Answer"><textarea id="example-answer" rows={1} value={example.answer} onChange={(e) => change({ answer: e.target.value })} className={grow} /></Field>
    </>
  );
}

/** What still has to be done before learners can answer the question. The server refuses to publish a lesson with such a question. */
function choiceProblem(options: string[], correct: number): string | null {
  if (options.some((o) => !o.trim())) return options.length > 2 ? "Write every choice, or remove the empty one." : "Write every choice.";
  if (new Set(options.map(normalizeAnswer)).size !== options.length) return "Two choices are the same. Change one of them.";
  if (correct < 0) return "Mark the correct choice.";
  return null;
}

function QuizFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  const meta = metaOf(block);
  const options: string[] = Array.isArray(meta.options) && meta.options.length > 0 ? meta.options.map((o: unknown) => String(o ?? "")) : ["", ""];
  // the place of the correct choice is remembered here, so its text can be emptied and typed again
  const [correct, setCorrect] = useState(() => (meta.correctAnswer ? options.findIndex((o) => normalizeAnswer(o) === normalizeAnswer(String(meta.correctAnswer))) : -1));
  const setMeta = (part: Meta, more: Partial<ContentBlock> = {}) => onChange({ metadata: JSON.stringify({ ...meta, ...part }), ...more });
  const problem = choiceProblem(options, correct);
  return (
    <>
      <Field id="quiz-question" label="Question" tip={<MathTip />}><textarea id="quiz-question" rows={2} value={meta.question || block.content || ""} onChange={(e) => setMeta({ question: e.target.value }, { content: e.target.value })} placeholder="Enter the prompt here" className={grow} /></Field>
      <fieldset>
        <legend className={fieldLabel}>Answer choices</legend>
        <ChoiceList
          name="section-correct"
          choices={options.map((text, i) => ({ id: String(i), text }))}
          correctId={correct >= 0 ? String(correct) : ""}
          onChange={(choices, id) => {
            const at = choices.findIndex((c) => c.id === id);
            const texts = choices.map((c) => c.text);
            setCorrect(at);
            setMeta({ options: texts, correctAnswer: at >= 0 ? texts[at] : "" });
          }}
        />
        {problem && <p data-testid="choice-problem" className={`${noteWarn} mt-3`}>{problem}</p>}
      </fieldset>
      <Field id="quiz-explanation" label="Explanation, shown after an answer"><textarea id="quiz-explanation" rows={2} value={meta.explanation || ""} onChange={(e) => setMeta({ explanation: e.target.value })} placeholder="Why the correct choice is right" className={grow} /></Field>
      {block.type === "QUESTION" && <Field id="quiz-hint" label="Hint (optional)"><textarea id="quiz-hint" rows={1} value={meta.hint || ""} onChange={(e) => setMeta({ hint: e.target.value })} placeholder="A tip that does not give the answer" className={grow} /></Field>}
    </>
  );
}

function PictureFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  const meta = metaOf(block);
  const url: string = meta.url || "";
  const stored = url.startsWith("data:"); // the picture itself, saved inside the lesson
  const [other, setOther] = useState(false);
  const setMeta = (part: Meta, more: Partial<ContentBlock> = {}) => onChange({ metadata: JSON.stringify({ ...meta, ...part }), ...more });
  return (
    <>
      {url && <img src={url} alt={meta.alt || ""} referrerPolicy="no-referrer" className="max-h-56 max-w-full rounded-xl border border-[#D9E2F5] bg-white object-contain" />}
      {stored && !other ? (
        <div className="flex flex-wrap items-center gap-3"><p className="text-sm text-slate-600">This picture is saved inside the lesson.</p><button type="button" onClick={() => setOther(true)} className={btnOutline}>Use Another Picture</button></div>
      ) : (
        <Field id="picture-url" label="Picture link" tip="Paste the address of a picture on the web. It should start with https://."><input id="picture-url" type="text" value={stored ? "" : url} onChange={(e) => setMeta({ url: e.target.value })} placeholder="https://..." className={field} /></Field>
      )}
      <Field id="picture-alt" label="What the picture shows" tip="Read aloud to learners who cannot see the picture."><input id="picture-alt" type="text" value={meta.alt || ""} onChange={(e) => setMeta({ alt: e.target.value })} className={field} /></Field>
      <Field id="picture-caption" label="Caption" tip={<MathTip />}><textarea id="picture-caption" rows={2} value={meta.caption || block.content} onChange={(e) => setMeta({ caption: e.target.value }, { content: e.target.value })} className={grow} /></Field>
    </>
  );
}

function VideoFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  const meta = metaOf(block);
  const setMeta = (part: Meta) => onChange({ metadata: JSON.stringify({ ...meta, ...part }) });
  return (
    <>
      <Field id="video-link" label="YouTube link">
        <input
          id="video-link"
          type="text"
          value={meta.url || meta.youtubeId || ""}
          onChange={(e) => {
            const val = e.target.value;
            const match = val.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
            setMeta({ youtubeId: match ? match[1] : val, url: val });
          }}
          placeholder="https://www.youtube.com/watch?v=..."
          className={field}
        />
      </Field>
      <Field id="video-channel" label="Channel name" tip="Shown under the video. It says Mathisipan when this is empty."><input id="video-channel" type="text" value={meta.channelName || ""} onChange={(e) => setMeta({ channelName: e.target.value })} placeholder="Mathisipan" className={field} /></Field>
      <TextField block={block} onChange={onChange} rows={2} label="What to watch for" placeholder="Tell learners why they should watch this video" />
    </>
  );
}

function PracticeFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  const meta = metaOf(block);
  const setMeta = (part: Meta) => onChange({ metadata: JSON.stringify({ ...meta, ...part }) });
  return (
    <>
      <p className="text-sm text-slate-600">Learners get a button that opens the published practice set of this lesson.</p>
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-4">
        <Field id="practice-skill" label="Skill to practise"><input id="practice-skill" type="text" value={meta.skillName || ""} onChange={(e) => setMeta({ skillName: e.target.value })} placeholder="e.g. Adding integers" className={field} /></Field>
        <Field id="practice-count" label="Number of questions"><input id="practice-count" type="number" min={1} max={100} value={meta.questionCount ?? ""} onChange={(e) => setMeta({ questionCount: parseInt(e.target.value, 10) || undefined })} className={field} /></Field>
      </div>
      <TextField block={block} onChange={onChange} rows={2} label="Instructions" placeholder="Tell learners what the practice covers" />
    </>
  );
}

/** The fields of one lesson section, by its type. */
export function SectionFields({ block, onChange }: { block: ContentBlock; onChange: Change }) {
  switch (block.type) {
    case "EXAMPLE": return <ExampleFields block={block} onChange={onChange} />;
    case "CHECKPOINT":
    case "QUESTION": return <QuizFields block={block} onChange={onChange} />;
    case "IMAGE": return <PictureFields block={block} onChange={onChange} />;
    case "VIDEO": return <VideoFields block={block} onChange={onChange} />;
    case "PRACTICE": return <PracticeFields block={block} onChange={onChange} />;
    case "INTERACTIVE": return <TextField block={block} onChange={onChange} rows={3} label="What to explore" placeholder="Tell learners what to try on the number line" tip="Learners get a number line from −6 to 6 with two points they can move." />;
    case "HINT": return <TextField block={block} onChange={onChange} rows={3} label="Hint" placeholder="Write a tip learners can open" />;
    case "SUMMARY": return <TextField block={block} onChange={onChange} rows={6} label="Key points" placeholder="• First key point" tip="Start each point on a new line with •." />;
    default: return <TextField block={block} onChange={onChange} rows={8} label="Explanation" placeholder="Enter instructional text here" />;
  }
}
