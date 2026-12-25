import { useEffect, useRef, useSyncExternalStore } from "react";

const OPEN_TUTOR_EVENT = "tuklas:open-tutor";
const TUTOR_OFF_EVENT = "tuklas:tutor-off";
let tutorOff = false;

/** Asks the page that is showing to open its own tutor. Returns false when the page has none. */
export const openPageTutor = (): boolean => !window.dispatchEvent(new Event(OPEN_TUTOR_EVENT, { cancelable: true }));

/** For a page with a tutor: `open` runs when "AI Tutor" is chosen in the menu. Pass null while the tutor cannot be used. */
export function useOpenTutor(open: (() => void) | null) {
  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    const onAsk = (e: Event) => {
      if (!latest.current) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener(OPEN_TUTOR_EVENT, onAsk);
    return () => window.removeEventListener(OPEN_TUTOR_EVENT, onAsk);
  }, []);
}

/** For a page where the tutor must not be used, such as a test in progress. */
export function useTutorOff(off: boolean) {
  useEffect(() => {
    if (!off) return;
    const set = (value: boolean) => { tutorOff = value; window.dispatchEvent(new Event(TUTOR_OFF_EVENT)); };
    set(true);
    return () => set(false);
  }, [off]);
}

/** True while a page has switched the tutor off. */
export function useIsTutorOff(): boolean {
  return useSyncExternalStore(
    (changed) => { window.addEventListener(TUTOR_OFF_EVENT, changed); return () => window.removeEventListener(TUTOR_OFF_EVENT, changed); },
    () => tutorOff,
    () => false
  );
}
