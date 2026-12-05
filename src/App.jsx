import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import {
  ArrowLeft, RotateCcw, Volume2, VolumeX, MousePointerClick, MapPin, Gauge, Sparkles, MessageCircleQuestion,
  ClipboardCheck, Check, Play, Hand, Stethoscope, Languages, Accessibility, ScanFace,
} from 'lucide-react';
import { reducer, initialState } from './logic/session.js';
import { initFromUrl } from './logic/demo.js';
import { getNode } from './logic/decisionTree.js';
import { triage } from './logic/triage.js';
import { ZONE_LABELS } from './logic/bodyZones.js';
import { UI, STEP_Q, TRIAGE_TEXT, qualityById } from './i18n/strings.js';
import { nodePhrase } from './audio/phrases.js';
import { configure, speak, stop } from './audio/speech.js';
import { launchEviacam, autoLaunchEviacamOnce } from './eviacam.js';
import { isLocked, lockInput, unlockInput, useInputLocked } from './gate.js';

// Pacing for head-tracking users (see src/gate.js)
const ADVANCE_DELAY_MS = 550; // keep the chosen button highlighted briefly before the page changes
const MIN_LOCK_MS = 1200; // each new page ignores input at least this long, and until its question is spoken
const NAV_ACTIONS = new Set(['START', 'CONFIRM_ZONE', 'CONFIRM_SEVERITY', 'SELECT_QUALITY', 'ANSWER', 'RECHECK', 'BACK', 'RESET']);
import { SettingsContext, Tap, Ur } from './components/ui.jsx';
import BodyScreen from './components/BodyScreen.jsx';
import BodyFigure from './components/BodyFigure.jsx';
import ScaleScreen from './components/ScaleScreen.jsx';
import QualityScreen from './components/QualityScreen.jsx';
import QuestionScreen from './components/QuestionScreen.jsx';
import ResultScreen from './components/ResultScreen.jsx';

const STEPS = [
  { id: 'body', Icon: MapPin, en: 'Location', ur: 'جگہ' },
  { id: 'scale', Icon: Gauge, en: 'Intensity', ur: 'شدت' },
  { id: 'quality', Icon: Sparkles, en: 'Character', ur: 'نوعیت' },
  { id: 'questions', Icon: MessageCircleQuestion, en: 'Follow-up', ur: 'سوالات' },
  { id: 'result', Icon: ClipboardCheck, en: 'Result', ur: 'نتیجہ' },
];

function loadSettings() {
  try {
    return { dwell: false, audio: true, lang: 'ur', ...JSON.parse(localStorage.getItem('pb-settings') || '{}') };
  } catch {
    return { dwell: false, audio: true, lang: 'ur' };
  }
}

/** The question for the current page: spoken on arrival and shown in the top bar. */
function pagePhrase(state) {
  switch (state.step) {
    case 'body': return STEP_Q.body;
    case 'scale': return state.recheck ? STEP_Q.recheck : STEP_Q.scale;
    case 'quality': return STEP_Q.quality;
    case 'questions': return nodePhrase(getNode(state.zone, state.nodeId));
    case 'result': return TRIAGE_TEXT[triage(state).level];
    default: return null;
  }
}

function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0d9488" />
      <path d="M6 24 Q20 8 34 24" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M6 24 H13 L16 18 L20 29 L23 21 L25 24 H34" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SettingsPanel({ settings, setSettings, dark = true, compact = false }) {
  const v = dark ? 'dark' : 'card';
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const sub = dark ? 'text-white/60' : 'text-muted';
  // Sidebar: 2x2 grid (Audio | Dwell / اردو | EN). Compact: one row of icon buttons.
  const btn = compact ? 'h-20 w-20' : 'h-20 w-full';
  return (
    <div className={compact ? 'flex gap-2' : 'grid grid-cols-2 gap-2'}>
      <Tap
        alwaysOn
        variant={v}
        selected={settings.audio}
        onClick={() => set({ audio: !settings.audio })}
        speak={settings.audio ? UI.audioOff : UI.audioOn}
        className={`${btn} flex flex-col items-center justify-center gap-1`}
      >
        {settings.audio ? <Volume2 size={24} aria-hidden="true" /> : <VolumeX size={24} aria-hidden="true" />}
        {!compact && <span className={`text-xs font-semibold ${sub}`}>Audio {settings.audio ? 'on' : 'off'}</span>}
      </Tap>
      <Tap
        alwaysOn
        variant={v}
        selected={settings.dwell}
        onClick={() => set({ dwell: !settings.dwell })}
        speak={settings.dwell ? UI.dwellOff : UI.dwellOn}
        className={`${btn} flex flex-col items-center justify-center gap-1`}
      >
        <MousePointerClick size={24} aria-hidden="true" />
        {!compact && <span className={`text-xs font-semibold ${sub}`}>Dwell {settings.dwell ? 'on' : 'off'}</span>}
      </Tap>
      <Tap alwaysOn variant={v} selected={settings.lang === 'ur'} onClick={() => set({ lang: 'ur' })} speak={UI.langUr}
        role="radio" aria-checked={settings.lang === 'ur'} className={btn}>
        <Ur className="text-xl">اردو</Ur>
      </Tap>
      <Tap alwaysOn variant={v} selected={settings.lang === 'en'} onClick={() => set({ lang: 'en' })} speak={UI.langEn}
        role="radio" aria-checked={settings.lang === 'en'} className={`${btn} font-bold`}>
        EN
      </Tap>
    </div>
  );
}

function Sidebar({ state, settings, setSettings }) {
  const current = STEPS.findIndex((s) => s.id === state.step);
  const quality = qualityById(state.quality);
  const values = {
    body: state.zone && ZONE_LABELS[state.zone],
    scale: state.timeline.length ? `${state.timeline[state.timeline.length - 1].level} / 10` : null,
    quality: quality?.en,
    questions: state.answers.length ? `${state.answers.length} answered` : null,
    result: state.step === 'result' ? triage(state).short : null,
  };
  return (
    <aside className="no-print hidden lg:flex flex-col bg-navy text-white px-4 py-4 gap-4 h-screen overflow-y-auto">
      <div className="flex items-center gap-3 px-1">
        <Logo className="h-11 w-11" />
        <div>
          <div className="text-xl font-extrabold tracking-tight">PainBridge</div>
          <div className="text-xs text-white/55">Pain communication aid</div>
        </div>
      </div>

      <nav aria-label="Progress">
        <ol className="flex flex-col gap-1">
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li key={s.id} className={`flex items-center gap-3 rounded-2xl px-3 py-1.5 ${active ? 'bg-white/10' : ''}`}>
                <span className={`grid place-items-center h-10 w-10 rounded-xl shrink-0 ${
                  done ? 'bg-brand text-white' : active ? 'bg-white text-navy' : 'bg-white/5 text-white/40'}`}>
                  {done ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : <s.Icon size={20} aria-hidden="true" />}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className={`text-sm font-semibold ${active ? 'text-white' : done ? 'text-white/85' : 'text-white/45'}`}>
                    {s.en} <Ur className="text-xs text-white/45 mr-1">{s.ur}</Ur>
                  </span>
                  <span className="text-xs text-teal-300 truncate">{values[s.id] || (active ? 'In progress' : '')}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-auto flex flex-col gap-2">
        <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/40 px-1">Accessibility</span>
        <SettingsPanel settings={settings} setSettings={setSettings} />
      </div>
    </aside>
  );
}

function TopBar({ state, dispatch, phrase, settings, setSettings }) {
  const stepIndex = STEPS.findIndex((s) => s.id === state.step);
  const locked = useInputLocked();
  return (
    <header className="no-print shrink-0 bg-canvas/85 backdrop-blur border-b border-line px-4 md:px-6 py-2 flex items-center gap-3">
      <Tap onClick={() => dispatch({ type: 'BACK' })} disabled={!state.history.length} speak={UI.back} variant="card"
        className="w-20 md:w-24 flex flex-col items-center justify-center gap-0.5">
        <ArrowLeft size={26} aria-hidden="true" />
        <span className="text-xs font-semibold text-muted">Back</span>
      </Tap>
      <Tap onClick={() => dispatch({ type: 'RESET' })} speak={UI.restart} variant="card"
        className="w-20 md:w-24 flex flex-col items-center justify-center gap-0.5">
        <RotateCcw size={24} aria-hidden="true" />
        <span className="text-xs font-semibold text-muted">Restart</span>
      </Tap>

      <div className="flex-1 min-w-0 px-2">
        <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-brand-dark">
          Step {stepIndex + 1} of {STEPS.length} · {STEPS[stepIndex]?.en}
          {locked && (
            <span className="ml-3 inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 normal-case tracking-normal" role="status">
              <span className="eq flex items-end h-3.5" aria-hidden="true"><span /><span /><span /></span>
              Listen · <Ur className="leading-none">سنیں</Ur>
            </span>
          )}
        </div>
        {phrase && (
          <h1 className="flex flex-wrap items-baseline gap-x-4">
            <Ur className="text-2xl font-bold leading-[1.7]">{phrase.ur}</Ur>
            <span className="text-base md:text-lg text-muted font-medium truncate">{phrase.en}</span>
          </h1>
        )}
      </div>

      <HeadTrackingButton />
      <Tap alwaysOn onClick={() => speak(phrase)} speak={UI.repeat} disabled={!settings.audio} variant="primary"
        className="w-20 md:w-24 flex flex-col items-center justify-center gap-1">
        <span className="eq flex items-end h-4" aria-hidden="true"><span /><span /><span /></span>
        <span className="text-xs font-semibold">Repeat</span>
      </Tap>
      <div className="lg:hidden">
        <SettingsPanel settings={settings} setSettings={setSettings} dark={false} compact />
      </div>
    </header>
  );
}

/** Manual backup for the automatic Eviacam launch (see src/eviacam.js and scripts/setup-eviacam.ps1). */
function HeadTrackingButton({ dark = false }) {
  return (
    <Tap alwaysOn onClick={launchEviacam} speak={UI.headTracking} variant={dark ? 'dark' : 'card'}
      className="w-20 md:w-24 h-20 flex flex-col items-center justify-center gap-1">
      <ScanFace size={26} aria-hidden="true" />
      <span className={`text-xs font-semibold ${dark ? 'text-white/70' : 'text-muted'}`}>Eviacam</span>
    </Tap>
  );
}

function Welcome({ onStart, settings, setSettings }) {
  const features = [
    { Icon: Hand, en: 'No reading or typing needed', ur: 'پڑھنے یا لکھنے کی ضرورت نہیں' },
    { Icon: Languages, en: 'Spoken guidance in Urdu & English', ur: 'اردو اور انگریزی میں آواز' },
    { Icon: Accessibility, en: 'Head-tracking, switch & touch ready', ur: 'سر کی حرکت اور ٹچ سے استعمال' },
    { Icon: Stethoscope, en: 'Clear report for your doctor', ur: 'ڈاکٹر کے لیے واضح رپورٹ' },
  ];
  return (
    <div className="min-h-screen bg-navy text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07] pointer-events-none" aria-hidden="true"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
      <div className="absolute -top-40 -right-40 h-[36rem] w-[36rem] rounded-full bg-brand/25 blur-3xl pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-4 flex flex-col h-screen">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <span className="text-xl font-extrabold tracking-tight">PainBridge</span>
          </div>
          <div className="flex gap-2">
            <HeadTrackingButton dark />
            <SettingsPanel settings={settings} setSettings={setSettings} compact />
          </div>
        </header>

        <main className="flex-1 min-h-0 grid lg:grid-cols-[1.1fr_1fr] gap-8 items-center py-2">
          <div className="flex flex-col gap-4 2xl:gap-5 fade-in">
            <span className="self-start inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/15 px-4 py-1.5 text-sm text-teal-200">
              <span className="h-2 w-2 rounded-full bg-teal-300" /> Inclusion &amp; Accessibility
              <span className="text-white/40">· A communication aid, not a diagnostic tool</span>
            </span>
            <h1 className="text-5xl 2xl:text-6xl font-extrabold tracking-tight leading-[1.02]">
              Communicate pain<br /><span className="text-teal-300">without words.</span>
            </h1>
            <Ur className="text-2xl 2xl:text-3xl text-white/90 leading-[1.7]">{UI.tagline.ur}</Ur>

            <Tap onClick={onStart} speak={UI.start} variant="primary"
              className="self-start h-24 px-8 flex items-center gap-5 text-left bg-teal-500! border-teal-400! hover:bg-teal-400! shadow-2xl shadow-teal-500/30">
              <span className="grid place-items-center h-16 w-16 rounded-full bg-white text-teal-700">
                <Play size={32} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-3xl font-bold">Start</span>
                <Ur className="text-2xl text-white/90">{UI.start.ur}</Ur>
              </span>
            </Tap>

            <ul className="grid sm:grid-cols-2 gap-3 max-w-2xl">
              {features.map((f) => (
                <li key={f.en} className="flex items-center gap-3 rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-2">
                  <f.Icon size={22} className="text-teal-300 shrink-0" aria-hidden="true" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm font-medium">{f.en}</span>
                    <Ur className="text-sm text-white/60 leading-[1.7]">{f.ur}</Ur>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:flex justify-center fade-in" aria-hidden="true">
            <div className="relative rounded-[2.5rem] bg-white/[0.04] ring-1 ring-white/10 p-6 xl:p-8 backdrop-blur">
              <BodyFigure view="front" selected="chest" interactive={false} className="h-[min(480px,60vh)] w-auto" />
              <div className="absolute top-[24%] -right-16 rounded-2xl bg-white text-ink shadow-2xl px-5 py-4 flex items-center gap-4">
                <span className="text-4xl font-black text-rose-600 tabular-nums">8</span>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs text-muted font-semibold uppercase tracking-wider">Chest</span>
                  <span className="font-bold">Stabbing</span>
                </div>
              </div>
              <div className="absolute bottom-[18%] -left-20 rounded-2xl bg-rose-600 text-white shadow-2xl px-5 py-3 font-bold">
                Go to emergency now
              </div>
            </div>
          </div>
        </main>

      </div>
    </div>
  );
}

export default function App() {
  const [state, rawDispatch] = useReducer(reducer, initialState, initFromUrl);

  // Navigation is paced: lock input, show the choice briefly, then change page.
  const dispatch = useCallback((action) => {
    if (!NAV_ACTIONS.has(action.type)) return rawDispatch(action);
    if (isLocked()) return; // a second click/dwell while already moving on
    lockInput();
    setTimeout(() => rawDispatch(action), ADVANCE_DELAY_MS);
  }, []);
  const [settings, setSettings] = useState(loadSettings);
  const { step } = state;

  // Start Eviacam head tracking as soon as the page opens.
  useEffect(() => {
    autoLaunchEviacamOnce();
  }, []);

  useEffect(() => {
    configure({ enabled: settings.audio, lang: settings.lang });
    localStorage.setItem('pb-settings', JSON.stringify(settings));
  }, [settings]);

  const phrase = useMemo(() => pagePhrase(state), [state]);

  // Each new page (or follow-up question): speak its question and keep input locked until it has been
  // spoken (min MIN_LOCK_MS), so a resting head-tracking cursor can't trigger the next button.
  const pageKey = `${step}|${state.nodeId}|${state.recheck}|${state.timeline.length}`;
  useEffect(() => {
    if (!phrase) {
      stop();
      unlockInput();
      return undefined;
    }
    let alive = true;
    lockInput();
    const minWait = new Promise((r) => setTimeout(r, MIN_LOCK_MS));
    Promise.all([minWait, speak(phrase)]).then(() => alive && unlockInput());
    return () => {
      alive = false;
    };
  }, [pageKey, settings.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SettingsContext.Provider value={settings}>
      {step === 'welcome' ? (
        <Welcome onStart={() => dispatch({ type: 'START' })} settings={settings} setSettings={setSettings} />
      ) : (
        <div className="h-screen overflow-hidden lg:grid lg:grid-cols-[260px_1fr]">
          <Sidebar state={state} settings={settings} setSettings={setSettings} />
          <div className="flex flex-col h-screen min-w-0">
            <TopBar state={state} dispatch={dispatch} phrase={phrase} settings={settings} setSettings={setSettings} />
            <main className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center px-4 md:px-6 py-4">
              {step === 'body' && (
                <BodyScreen
                  view={state.view}
                  initialZone={state.zone}
                  onView={(view) => dispatch({ type: 'SET_VIEW', view })}
                  onConfirm={(zone) => dispatch({ type: 'CONFIRM_ZONE', zone })}
                />
              )}
              {step === 'scale' && (
                <ScaleScreen key={state.timeline.length} onConfirm={(level) => dispatch({ type: 'CONFIRM_SEVERITY', level })} />
              )}
              {step === 'quality' && <QualityScreen onSelect={(quality) => dispatch({ type: 'SELECT_QUALITY', quality })} />}
              {step === 'questions' && (
                <QuestionScreen
                  key={state.nodeId}
                  zone={state.zone}
                  nodeId={state.nodeId}
                  answeredCount={state.answers.length}
                  onAnswer={(answer) => dispatch({ type: 'ANSWER', answer })}
                />
              )}
              {step === 'result' && (
                <ResultScreen
                  session={state}
                  onRecheck={() => dispatch({ type: 'RECHECK' })}
                  onRestart={() => dispatch({ type: 'RESET' })}
                />
              )}
            </main>
          </div>
        </div>
      )}
    </SettingsContext.Provider>
  );
}
