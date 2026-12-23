import { useEffect, useRef } from "react";

const OPEN_TUTOR_EVENT = "tuklas:open-tutor";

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
