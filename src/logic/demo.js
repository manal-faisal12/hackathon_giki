// Demo presets: open the app with ?demo=<step> to jump straight to a screen
// of the scripted chest-pain demo (useful for rehearsals and fallback screenshots).
//   ?demo=body | scale | quality | questions | result
import { reducer, initialState } from './session.js';

const MIN = 60_000;

export function demoState(stop) {
  const t0 = Date.now() - 20 * MIN;
  const script = [
    ['body', { type: 'START' }],
    ['scale', { type: 'CONFIRM_ZONE', zone: 'chest' }],
    ['quality', { type: 'CONFIRM_SEVERITY', level: 8, time: t0 }],
    ['questions', { type: 'SELECT_QUALITY', quality: 'stabbing' }],
    [null, { type: 'ANSWER', answer: 'yes' }],
    [null, { type: 'ANSWER', answer: 'yes' }],
    [null, { type: 'ANSWER', answer: 'yes' }],
    [null, { type: 'RECHECK' }],
    [null, { type: 'CONFIRM_SEVERITY', level: 6, time: t0 + 10 * MIN }],
    [null, { type: 'RECHECK' }],
    ['result', { type: 'CONFIRM_SEVERITY', level: 9, time: t0 + 20 * MIN }],
  ];
  let s = initialState;
  for (const [label, action] of script) {
    s = reducer(s, action);
    if (label === stop) return s;
  }
  return initialState;
}

export function initFromUrl() {
  if (typeof window === 'undefined') return initialState;
  const stop = new URLSearchParams(window.location.search).get('demo');
  return stop ? demoState(stop) : initialState;
}
