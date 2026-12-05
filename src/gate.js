// Input gate: briefly blocks clicks/dwell while a page changes and its question is spoken,
// so a head-tracking cursor resting where the next button appears can't "click" it by accident.
import { useSyncExternalStore } from 'react';

let locked = false;
let failsafe = null;
const subs = new Set();
const emit = () => subs.forEach((fn) => fn());

export const isLocked = () => locked;

export function lockInput(maxMs = 8000) {
  locked = true;
  clearTimeout(failsafe);
  failsafe = setTimeout(unlockInput, maxMs); // never stay stuck
  emit();
}

export function unlockInput() {
  clearTimeout(failsafe);
  if (!locked) return;
  locked = false;
  emit();
}

export function useInputLocked() {
  return useSyncExternalStore(
    (fn) => {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    () => locked,
  );
}
