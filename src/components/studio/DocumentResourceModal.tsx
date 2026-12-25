import React, { useRef, useState } from "react";
import { CheckCircle2, UploadCloud } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnOutline, btnPrimary, field, fieldLabel, noteError, noteWarn, textarea } from "@/components/ui/styles";

const MAX_BYTES = 25 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt"];

export interface UploadedResourceResult {
  resource: Record<string, any>;
  extraction?: {
    status: string;
    error?: string;
    pageCount?: number;
    chunkCount: number;
    usableByAITutor: boolean;
  };
}

export interface DocumentResourceModalProps {
  isOpen: boolean;
  lessonId: string;
  onClose: () => void;
  /** Called after the server has stored the resource (and, for documents, extracted its text). */
  onResourceAdded: (result: UploadedResourceResult) => void;
}

export function DocumentResourceModal({ isOpen, lessonId, onClose, onResourceAdded }: DocumentResourceModalProps) {
  const [activeTab, setActiveTab] = useState<"DOCUMENT" | "TEACHER_NOTE">("DOCUMENT");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<UploadedResourceResult["extraction"] | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const reset = () => {
    setTitle("");
    setFile(null);
    setNotes("");
    setError(null);
    setResult(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setResult(null);
    const picked = e.target.files?.[0] ?? null;
    if (!picked) return setFile(null);
    const lower = picked.name.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
      setFile(null);
      return setError("Unsupported file type. Choose a PDF, DOCX or TXT file.");
    }
    if (picked.size > MAX_BYTES) {
      setFile(null);
      return setError(`File is too large (${(picked.size / 1048576).toFixed(1)}MB). The limit is 25MB.`);
    }
    setFile(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);

    try {
      if (activeTab === "DOCUMENT") {
        if (!file) throw new Error("Choose a file to upload.");
        const res = await fetch(`/api/lessons/${lessonId}/documents`, {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "X-File-Name": encodeURIComponent(file.name),
            "X-Resource-Title": encodeURIComponent(title.trim()),
          },
          body: file,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Upload failed.");
        onResourceAdded({ resource: json.data, extraction: json.extraction });
        setResult(json.extraction);
        // Close automatically only when the AI Tutor can actually use the file; otherwise show why.
        if (json.extraction?.usableByAITutor) handleClose();
      } else {
        if (!title.trim() || !notes.trim()) throw new Error("Note title and content are required.");
        const res = await fetch(`/api/lessons/${lessonId}/notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.trim(), notes: notes.trim() }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Could not save the note.");
        onResourceAdded({ resource: json.data });
        handleClose();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const switchTab = (tab: "DOCUMENT" | "TEACHER_NOTE") => {
    setActiveTab(tab);
    setError(null);
    setResult(null);
  };

  return (
    <Dialog
      title="Add a Document or Note"
      text="The AI Tutor uses the text it can read here to help learners with this lesson."
      closeLabel="Close dialog"
      onClose={() => { if (!busy) handleClose(); }}
      footer={
        <>
          <button type="button" onClick={handleClose} disabled={busy} className={btnOutline}>{result ? "Done" : "Cancel"}</button>
          <button type="submit" form="resource-form" disabled={busy} className={btnPrimary}>{busy ? (activeTab === "DOCUMENT" ? "Uploading and reading…" : "Saving…") : "Save Resource"}</button>
        </>
      }
    >
      <Tabs idBase="resource" label="What to add" value={activeTab} onChange={switchTab} items={[{ id: "DOCUMENT", label: "Document" }, { id: "TEACHER_NOTE", label: "Teacher Note" }]} />
      <TabPanel idBase="resource" value={activeTab} className="pt-4">
        <form id="resource-form" onSubmit={handleSubmit} className="space-y-4">
          {error && <p role="alert" className={noteError}>{error}</p>}
          {result && !result.usableByAITutor && <p role="status" className={noteWarn}>The file was added, but the AI Tutor cannot read it. {result.error}</p>}

          {activeTab === "DOCUMENT" ? (
            <>
              <div>
                <span className={fieldLabel}>File</span>
                <input id="doc-file" ref={fileInput} type="file" accept=".pdf,.docx,.txt" aria-label="File" onChange={handleFileChange} className="peer sr-only" />
                <label htmlFor="doc-file" className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#A9B8D6] bg-[#F8FAFF] px-4 py-6 text-center cursor-pointer hover:border-tuklas-primary peer-focus-visible:border-tuklas-primary peer-focus-visible:ring-2 peer-focus-visible:ring-tuklas-primary/30">
                  {file ? (
                    <>
                      <CheckCircle2 aria-hidden="true" className="w-6 h-6 text-[#15803D]" />
                      <span className="text-sm font-semibold text-tuklas-topbar break-all">{file.name}</span>
                      <span className="text-sm text-slate-600">{(file.size / 1048576).toFixed(2)} MB</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud aria-hidden="true" className="w-6 h-6 text-tuklas-primary" />
                      <span className="text-sm font-semibold text-tuklas-topbar">Choose a PDF, DOCX or TXT file</span>
                      <span className="text-sm text-slate-600">Up to 25 MB</span>
                    </>
                  )}
                </label>
                <p className="mt-1.5 text-sm text-slate-600">The AI Tutor cannot read a scanned PDF, which holds only pictures of pages.</p>
              </div>
              <div>
                <label htmlFor="doc-title" className={fieldLabel}>Name to show (optional)</label>
                <input id="doc-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Leave empty to use the file name" className={field} />
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="note-title" className={fieldLabel}>Note title</label>
                <input id="note-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Common mistakes with signs" className={field} />
              </div>
              <div>
                <label htmlFor="note-body" className={fieldLabel}>Note</label>
                <textarea id="note-body" rows={5} required value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Write the steps, common mistakes or questions to ask learners" className={textarea} />
              </div>
            </>
          )}
        </form>
      </TabPanel>
    </Dialog>
  );
}
