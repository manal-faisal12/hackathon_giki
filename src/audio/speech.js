// Audio guidance. Plays pre-generated neural-voice clips from /audio (works offline,
// same voice in every browser). Falls back to the browser's speechSynthesis if a clip is missing.
// speak() returns a Promise that resolves when the phrase has finished (or was stopped / couldn't play).
import { phraseId } from './phrases.js';

let settings = { enabled: true, lang: 'ur' };
let current = null; // { audio, done, finish }

export function configure(next) {
  settings = { ...settings, ...next };
  if (!settings.enabled) stop();
}

export function stop() {
  if (current) {
    current.done = true;
    current.audio.pause();
    current.finish();
    current = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}

function tts(text, lang, onEnd) {
  const synth = window.speechSynthesis;
  if (!synth) return onEnd();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
  const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang));
  if (voice) u.voice = voice;
  u.rate = 0.95;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
}

/** Speak a bilingual phrase { en, ur } in the current language. Resolves when finished. */
export function speak(phrase) {
  if (!settings.enabled || !phrase || typeof window === 'undefined') return Promise.resolve();
  const lang = settings.lang;
  const text = phrase[lang] || phrase.en;
  if (!text) return Promise.resolve();
  stop();

  return new Promise((resolve) => {
    let resolved = false;
    const finish = () => {
      if (!resolved) {
        resolved = true;
        resolve();
      }
    };
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/${phraseId(lang, text)}.mp3`);
    const entry = { audio, done: false, finish };
    current = entry;
    const fallback = () => {
      if (entry.done || current !== entry) return finish();
      entry.done = true;
      tts(text, lang, finish);
    };
    audio.addEventListener('ended', finish);
    audio.addEventListener('error', fallback);
    audio.play().catch((err) => {
      // Autoplay blocked before the first user click: stay silent.
      if (err?.name === 'NotAllowedError') return finish();
      fallback();
    });
  });
}
