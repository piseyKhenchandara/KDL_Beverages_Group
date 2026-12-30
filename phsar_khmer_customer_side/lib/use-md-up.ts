import { useSyncExternalStore } from "react";

const MD_QUERY = "(min-width: 48rem)";

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia(MD_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(MD_QUERY).matches;
}

/** SSR + jsdom stay on the phone layout so mobile remains the default UI. */
function getServerSnapshot() {
  return false;
}

/** `true` from the Tailwind `md` breakpoint (48rem) upward. */
export function useMdUp() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
