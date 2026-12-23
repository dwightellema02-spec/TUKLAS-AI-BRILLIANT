/** What each kind of lesson section is called on screen, and what to do in it. */
const SECTION_TYPES: Record<string, { name: string; guide: string }> = {
  TEXT: { name: "Read", guide: "Read this part first. The next sections build on it." },
  IMAGE: { name: "Picture", guide: "Look at the picture closely, then read the note under it." },
  VIDEO: { name: "Video", guide: "Watch the video, then go on to the next section." },
  EXAMPLE: { name: "Example", guide: "Follow each step of the solution, then check the answer." },
  QUESTION: { name: "Question", guide: "Choose the best answer, then press Submit Answer." },
  INTERACTIVE: { name: "Interactive Tool", guide: "Drag points A and B along the number line and watch what changes." },
  HINT: { name: "Hint", guide: "Open the hint if you need help with this lesson." },
  CHECKPOINT: { name: "Checkpoint", guide: "Choose the best answer, then press Submit Answer." },
  PRACTICE: { name: "Practice", guide: "Use what you learned in a short practice set." },
  SUMMARY: { name: "Summary", guide: "Review the main ideas, then complete the lesson." },
};

export const sectionType = (type: string) => SECTION_TYPES[type] ?? { name: "Section", guide: "" };

/** Sections with a question the learner must answer. */
export const isQuestion = (type: string) => type === "CHECKPOINT" || type === "QUESTION";
