import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { speak } from '../audio/speech.js';
import { UI } from '../i18n/strings.js';
import { isLocked, useInputLocked } from '../gate.js';

// ---------- Settings (dwell / audio / language) ----------
export const DWELL_MS = 1500;
const HOVER_SPEAK_DELAY = 280; // ms of hover before speaking, so sweeping across buttons stays quiet
export const SettingsContext = createContext({ dwell: false, audio: true, lang: 'ur' });
export const useSettings = () => useContext(SettingsContext);

/**
 * Dwell-to-click (optional) + speak-on-hover. Returns pointer/focus handlers.
 * While input is locked (page changing / question being spoken) hovering does nothing, and a pointer
 * that was already resting on the button must leave and come back (a fresh hover) before it counts.
 * `alwaysOn` controls (Repeat, settings) ignore the lock.
 */
export function useHoverActions(onActivate, phrase, disabled = false, alwaysOn = false) {
  const { dwell } = useSettings();
  const [dwelling, setDwelling] = useState(false);
  const dwellTimer = useRef(null);
  const speakTimer = useRef(null);
  const cb = useRef(onActivate);
  cb.current = onActivate;
  const phraseRef = useRef(phrase);
  phraseRef.current = phrase;
  const blocked = () => !alwaysOn && isLocked();

  useEffect(() => () => {
    clearTimeout(dwellTimer.current);
    clearTimeout(speakTimer.current);
  }, []);

  const enter = () => {
    clearTimeout(speakTimer.current);
    clearTimeout(dwellTimer.current);
    if (blocked()) return; // entered during the lock: ignore until the pointer leaves and re-enters
    if (phraseRef.current) {
      speakTimer.current = setTimeout(() => !blocked() && speak(phraseRef.current), HOVER_SPEAK_DELAY);
    }
    if (dwell && !disabled) {
      setDwelling(true);
      dwellTimer.current = setTimeout(() => {
        setDwelling(false);
        if (!blocked()) cb.current?.();
      }, DWELL_MS);
    }
  };
  const leave = () => {
    clearTimeout(speakTimer.current);
    clearTimeout(dwellTimer.current);
    setDwelling(false);
  };

  return {
    dwelling,
    /** Wrap a click handler so it is ignored while input is locked. */
    guard: (fn) => (e) => {
      if (blocked()) return;
      fn?.(e);
    },
    handlers: {
      onPointerEnter: enter,
      onPointerLeave: leave,
      onPointerDown: () => {
        clearTimeout(dwellTimer.current);
        setDwelling(false);
      },
      onFocus: () => phraseRef.current && !blocked() && speak(phraseRef.current),
    },
  };
}

const VARIANTS = {
  card: 'bg-white border-line text-ink hover:border-brand/60 hover:shadow-md shadow-sm',
  primary: 'bg-brand-dark border-brand-dark text-white hover:bg-brand shadow-md shadow-brand/20',
  ghost: 'bg-transparent border-transparent text-ink hover:bg-slate-200/60',
  dark: 'bg-navy-2 border-white/10 text-white hover:border-white/30',
};

/**
 * Large accessible button (>= 80px): click / keyboard / switch / dwell, and speaks `speak` on hover.
 * `speak` is a bilingual phrase { en, ur }. `alwaysOn` buttons stay usable while input is locked.
 */
export function Tap({
  onClick, label, speak: phrase, variant = 'card', selected = false, disabled = false, alwaysOn = false,
  className = '', children, ...rest
}) {
  const locked = useInputLocked() && !alwaysOn;
  const { dwelling, guard, handlers } = useHoverActions(onClick, phrase ?? (label ? { en: label } : null), disabled, alwaysOn);
  return (
    <button
      type="button"
      onClick={guard(onClick)}
      disabled={disabled}
      aria-label={label ?? phrase?.en}
      aria-pressed={selected || undefined}
      aria-busy={locked || undefined}
      title={label ?? phrase?.en}
      className={`relative overflow-hidden min-h-[80px] min-w-[80px] rounded-2xl border-2 transition-all duration-200
        select-none disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none
        ${locked && !selected ? 'opacity-55 cursor-wait' : 'cursor-pointer'}
        ${VARIANTS[variant]} ${selected ? 'ring-4 ring-brand/30 border-brand!' : ''}
        ${dwelling ? 'dwelling' : ''} ${className}`}
      style={{ '--dwell-ms': `${DWELL_MS}ms` }}
      {...handlers}
      {...rest}
    >
      {children}
      <span className="dwell-fill" aria-hidden="true" />
    </button>
  );
}

/** Urdu text in Nastaliq. */
export function Ur({ children, className = '' }) {
  return (
    <span lang="ur" className={`urdu ${className}`}>
      {children}
    </span>
  );
}

/** Bilingual label: English line + Urdu line. */
export function Bi({ phrase, en, ur, className = '', enClass = 'font-semibold', urClass = 'text-muted text-base' }) {
  return (
    <span className={`flex flex-col items-center leading-tight ${className}`}>
      <span className={enClass}>{en ?? phrase?.en}</span>
      <Ur className={urClass}>{ur ?? phrase?.ur}</Ur>
    </span>
  );
}

export function ConfirmButton({ onClick, disabled, className = '' }) {
  return (
    <Tap
      onClick={onClick}
      disabled={disabled}
      variant="primary"
      speak={UI.confirm}
      className={`h-24 w-full flex items-center justify-center gap-4 px-8 ${className}`}
    >
      <span className="grid place-items-center h-12 w-12 rounded-full bg-white/20">
        <Check size={30} strokeWidth={3} aria-hidden="true" />
      </span>
      <span className="flex flex-col items-start leading-tight">
        <span className="text-2xl font-bold">Confirm</span>
        <Ur className="text-lg text-white/85">{UI.confirm.ur}</Ur>
      </span>
    </Tap>
  );
}

export function Card({ className = '', children, ...rest }) {
  return (
    <section className={`print-plain rounded-3xl bg-white border border-line shadow-sm ${className}`} {...rest}>
      {children}
    </section>
  );
}
