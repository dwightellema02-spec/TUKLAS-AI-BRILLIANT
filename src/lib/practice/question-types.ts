/** The seven question types learners can meet in Tuklas, in plain words. */
export const QUESTION_TYPE_LABEL: Record<string, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  NUMERIC_INPUT: "Number Answer",
  TEXT_INPUT: "Short Answer",
  EQUATION: "Equation",
  MATCHING: "Matching",
  ORDERING: "Ordering",
};

export const questionTypeLabel = (type: string) => QUESTION_TYPE_LABEL[type] ?? type.toLowerCase().replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
