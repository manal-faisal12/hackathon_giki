// Writes scripts/phrases.json: every spoken phrase with its target mp3 file id.
// Run via `npm run audio` (which then calls scripts/gen_audio.py).
import { writeFileSync } from 'node:fs';
import { allPhrases, phraseId } from '../src/audio/phrases.js';

const seen = new Map();
for (const p of allPhrases()) {
  for (const lang of ['ur', 'en']) {
    const text = p[lang];
    if (!text) continue;
    const id = phraseId(lang, text);
    if (!seen.has(id)) seen.set(id, { id, lang, text });
  }
}
const out = [...seen.values()];
writeFileSync(new URL('./phrases.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(`exported ${out.length} phrases`);
