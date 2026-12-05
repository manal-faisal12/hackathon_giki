// Shared by the app (runtime) and scripts/export-phrases.mjs (build time).
import { UI, STEP_Q, LEVELS, levelPhrase, zonePhrase, QUALITIES, TRIAGE_TEXT } from '../i18n/strings.js';
import { TREES } from '../logic/decisionTree.js';
import { ZONE_LABELS } from '../logic/bodyZones.js';

/** Stable file id for a spoken phrase (FNV-1a 32-bit). */
export function phraseId(lang, text) {
  let h = 0x811c9dc5;
  const s = `${lang}|${text}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${lang}-${h.toString(16).padStart(8, '0')}`;
}

export const nodePhrase = (node) => ({ en: node.prompt, ur: node.ur });
export const optionPhrase = (o) => ({ en: o.label, ur: o.ur });
export const qualityPhrase = (q) => ({ en: `${q.en}. ${q.desc}`, ur: q.ur });

/** Every phrase the app can speak. */
export function allPhrases() {
  const list = [...Object.values(UI), ...Object.values(STEP_Q), ...Object.values(TRIAGE_TEXT)];
  for (const n of Object.keys(LEVELS)) list.push(levelPhrase(Number(n)));
  for (const z of Object.keys(ZONE_LABELS)) list.push(zonePhrase(z));
  for (const q of QUALITIES) list.push(qualityPhrase(q));
  for (const tree of Object.values(TREES)) {
    for (const node of Object.values(tree.nodes)) {
      list.push(nodePhrase(node));
      if (node.options) node.options.forEach((o) => list.push(optionPhrase(o)));
    }
  }
  return list;
}
