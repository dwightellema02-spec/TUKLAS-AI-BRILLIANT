/** What each kind of assessment is called on screen. */
const LABEL: Record<string, string> = {
  PRE_TEST: "Pre-Test",
  POST_TEST: "Post-Test",
  DIAGNOSTIC: "Diagnostic",
  FORMATIVE: "Quiz",
  SUMMATIVE: "Test",
  PRACTICE: "Practice",
};

export const assessmentTypeLabel = (type: string) => LABEL[type] ?? "Assessment";

/** Pre-tests and post-tests can be taken once, and their right answers are never shown. */
export const isTakenOnce = (type: string) => type === "PRE_TEST" || type === "POST_TEST";
