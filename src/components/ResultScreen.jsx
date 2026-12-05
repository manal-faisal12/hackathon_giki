import { Siren, Stethoscope, House, TriangleAlert, RefreshCw, Printer, UserPlus, LineChart, ClipboardList, CircleAlert, ListChecks } from 'lucide-react';
import { triage } from '../logic/triage.js';
import { ZONE_LABELS, FRONT_ZONES } from '../logic/bodyZones.js';
import { UI, ZONE_UR, LEVELS, TRIAGE_TEXT, qualityById } from '../i18n/strings.js';
import PainFace, { levelColor } from './PainFace.jsx';
import TimelineChart from './TimelineChart.jsx';
import BodyFigure from './BodyFigure.jsx';
import Icon from './Icon.jsx';
import { Tap, Ur, Card } from './ui.jsx';

const STYLE = {
  green: { Icon: House, band: 'from-emerald-600 to-emerald-500', dot: 'bg-emerald-500' },
  yellow: { Icon: Stethoscope, band: 'from-amber-500 to-amber-400', dot: 'bg-amber-400' },
  red: { Icon: Siren, band: 'from-rose-700 to-rose-600', dot: 'bg-rose-600' },
};

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[88px_1fr] gap-3 py-2 border-b border-line last:border-0 items-center">
      <dt className="text-xs text-muted font-medium uppercase tracking-wider">{label}</dt>
      <dd className="font-semibold text-[15px]">{children}</dd>
    </div>
  );
}

function CardHead({ Icon: I, title, ur }) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <span className="grid place-items-center h-9 w-9 rounded-xl bg-brand-soft text-brand-dark">
        <I size={20} aria-hidden="true" />
      </span>
      <h2 className="font-bold leading-tight">{title}</h2>
      {ur && <Ur className="text-sm text-muted ml-auto">{ur}</Ur>}
    </div>
  );
}

export default function ResultScreen({ session, onRecheck, onRestart }) {
  const result = triage(session);
  const { zone, timeline, answers } = session;
  const latest = timeline[timeline.length - 1].level;
  const quality = qualityById(session.quality);
  const concerns = answers.filter((a) => a.concern && !a.redFlag).map((a) => a.concern);
  const s = STYLE[result.level];
  const text = TRIAGE_TEXT[result.level];
  const view = FRONT_ZONES.some((z) => z.id === zone) ? 'front' : 'back';

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4 w-full max-w-7xl fade-in">
      {/* Urgency banner */}
      <section
        className={`shrink-0 relative overflow-hidden rounded-3xl bg-gradient-to-r ${s.band} text-white shadow-lg px-6 py-3 flex items-center gap-5`}
        aria-live="assertive"
        aria-label={result.title}
      >
        <span className="grid place-items-center h-16 w-16 shrink-0 rounded-2xl bg-white/15 ring-1 ring-white/30">
          <s.Icon size={36} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="flex flex-col min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-5">
            <span className="text-3xl xl:text-4xl font-extrabold tracking-tight">{text.en}</span>
            <Ur className="text-2xl leading-[1.7] text-white/95">{text.ur}</Ur>
          </div>
          {result.redFlags.length > 0 && (
            <span className="inline-flex items-center gap-2 text-sm md:text-base font-semibold text-white/95">
              <TriangleAlert size={18} aria-hidden="true" /> {result.redFlags[0]}
            </span>
          )}
        </div>
        <div className="ml-auto hidden md:block shrink-0 h-20 rounded-2xl bg-white/90 px-2 py-1" aria-hidden="true">
          <BodyFigure view={view} selected={zone} interactive={false} className="h-full w-auto" />
        </div>
      </section>

      <div className="flex-1 min-h-0 grid lg:grid-cols-3 gap-4">
        {/* Column 1: provider report */}
        <Card className="min-h-0 overflow-y-auto px-5 py-4 flex flex-col gap-2" aria-label="Summary for healthcare provider">
          <CardHead Icon={ClipboardList} title="Pain report" ur="ڈاکٹر کے لیے" />
          <dl>
            <Row label="Location">
              {ZONE_LABELS[zone]} <Ur className="text-muted font-normal ml-1 leading-[1.6]">{ZONE_UR[zone]}</Ur>
            </Row>
            <Row label="Pain now">
              <span style={{ color: levelColor(latest) }} className="font-black text-xl tabular-nums">{latest}</span>
              <span className="text-muted font-normal"> / 10 · </span>{LEVELS[latest].en}
            </Row>
            <Row label="Character">
              {quality ? (
                <span className="inline-flex items-center gap-2">
                  <Icon name={quality.icon} size={16} /> {quality.en}
                </span>
              ) : '—'}
            </Row>
            <Row label="Trend">
              <span className="tabular-nums">{timeline.map((e) => e.level).join(' → ')}</span>
            </Row>
            <Row label="Triage">
              <span className="inline-flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${s.dot}`} /> {result.short}
                <span className="text-muted font-normal text-sm">score {result.score}</span>
              </span>
            </Row>
          </dl>
          <p className="text-[11px] text-muted mt-auto pt-1">
            {new Date(timeline[0].time).toLocaleString()} · Communication aid, not a diagnostic tool.
          </p>
        </Card>

        {/* Column 2: flags + responses */}
        <Card className="min-h-0 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          <CardHead Icon={ListChecks} title="Flags & responses" />
          {(result.redFlags.length > 0 || concerns.length > 0) && (
            <ul className="rounded-2xl border border-line divide-y divide-line text-sm overflow-hidden">
              {result.redFlags.map((f) => (
                <li key={f} className="px-3 py-2 flex gap-2 items-start text-rose-800 bg-rose-50/70">
                  <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> <span className="font-medium">{f}</span>
                </li>
              ))}
              {concerns.map((c) => (
                <li key={c} className="px-3 py-2 flex gap-2 items-start text-amber-900">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {c}
                </li>
              ))}
            </ul>
          )}
          <ul className="rounded-2xl border border-line divide-y divide-line text-sm">
            {answers.map((a) => (
              <li key={a.nodeId} className="px-3 py-2 flex gap-2 items-center">
                <Icon name={a.icon} size={16} className="text-muted shrink-0" />
                <span className="text-ink/80">{a.prompt}</span>
                <span className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  a.answer === 'yes' ? 'bg-rose-100 text-rose-800' : a.answer === 'no' ? 'bg-slate-100 text-slate-700' : 'bg-slate-50 text-slate-500'
                }`}>
                  {a.answerLabel}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Column 3: timeline + actions (always visible) */}
        <div className="min-h-0 flex flex-col gap-4">
          <Card className="flex-1 min-h-0 px-5 py-4 flex flex-col gap-2">
            <CardHead Icon={LineChart} title="Pain this session" ur="اس دوران درد" />
            <div className="flex-1 min-h-0 flex items-center">
              <TimelineChart timeline={timeline} />
            </div>
            <Tap onClick={onRecheck} speak={UI.recheck} className="no-print shrink-0 w-full h-20 flex items-center gap-4 px-4">
              <span className="grid place-items-center h-12 w-12 rounded-2xl bg-brand-soft text-brand-dark">
                <RefreshCw size={24} aria-hidden="true" />
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="font-bold">Check again</span>
                <Ur className="text-sm text-muted leading-[1.7]">{UI.recheck.ur}</Ur>
              </span>
              <span className="ml-auto"><PainFace level={latest} size={44} /></span>
            </Tap>
          </Card>

          <div className="no-print shrink-0 grid grid-cols-2 gap-4">
            <Tap onClick={() => window.print()} speak={UI.print} className="h-20 flex items-center justify-center gap-3">
              <Printer size={24} aria-hidden="true" />
              <span className="flex flex-col items-start leading-tight">
                <span className="font-semibold">Print</span>
                <Ur className="text-sm text-muted leading-[1.7]">پرنٹ</Ur>
              </span>
            </Tap>
            <Tap onClick={onRestart} speak={UI.newPatient} className="h-20 flex items-center justify-center gap-3">
              <UserPlus size={24} aria-hidden="true" />
              <span className="flex flex-col items-start leading-tight">
                <span className="font-semibold">New patient</span>
                <Ur className="text-sm text-muted leading-[1.7]">{UI.newPatient.ur}</Ur>
              </span>
            </Tap>
          </div>
        </div>
      </div>
    </div>
  );
}
