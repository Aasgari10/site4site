// The browser's (and the phone's) Back button for things that open over the page: a panel, a dialog, the
// details of one item. While one is open it owns a history entry, so Back closes it, as its own close button
// does, instead of leaving the page. Nested ones close one at a time, the last opened first.

import { useEffect, useRef } from "react";

type Step = { id: number; close: { current: () => void } };

const steps: Step[] = [];
let lastId = 0;
/** popstate events caused by our own history.go(), to be ignored. */
let ignore = 0;
/** Entries closed from the page (not by Back) whose history entries are still to be taken off. */
let pending = 0;
let listening = false;

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("popstate", () => {
    if (ignore > 0) {
      ignore--;
      return;
    }
    steps.pop()?.close.current();
  });
}

/** Takes the history entries of steps closed from the page off the history, once, after this task. */
function dropPending() {
  queueMicrotask(() => {
    if (pending === 0) return;
    const n = pending;
    pending = 0;
    ignore++;
    window.history.go(-n);
  });
}

/** While `open`, Back calls `onBack` (which should close it) instead of leaving the page. */
export function useBackStep(open: boolean, onBack: () => void) {
  const close = useRef(onBack);
  close.current = onBack;
  useEffect(() => {
    if (!open) return;
    listen();
    const step: Step = { id: ++lastId, close };
    steps.push(step);
    window.history.pushState({ ...(window.history.state ?? {}), backStep: step.id }, "");
    return () => {
      const i = steps.indexOf(step);
      if (i < 0) return; // closed by Back: its entry is already gone
      steps.splice(i, 1);
      pending++;
      dropPending();
    };
  }, [open]);
}
