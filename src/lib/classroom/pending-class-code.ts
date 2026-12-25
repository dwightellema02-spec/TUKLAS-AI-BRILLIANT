/**
 * A class code typed on the home page before signing in. It is kept for this browser tab only, and the learner still
 * presses Join on the dashboard, so nobody is added to a class without choosing to.
 */
const KEY = "tuklas_pending_class_code";

export const cleanClassCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

export function savePendingClassCode(code: string) {
  try {
    window.sessionStorage.setItem(KEY, cleanClassCode(code));
  } catch {
    /* storage unavailable: the learner types the code again on the dashboard */
  }
}

export function readPendingClassCode(): string {
  try {
    return window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function clearPendingClassCode() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
