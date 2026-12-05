import { useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { FRONT_ZONES, BACK_ZONES, ZONE_LABELS } from '../logic/bodyZones.js';
import { UI, ZONE_UR } from '../i18n/strings.js';
import BodyFigure from './BodyFigure.jsx';
import { Tap, Ur, Card, ConfirmButton } from './ui.jsx';

function ViewToggle({ view, onView }) {
  const opt = (v, en, ur, phrase) => (
    <Tap
      onClick={() => onView(v)}
      speak={phrase}
      selected={view === v}
      variant={view === v ? 'card' : 'ghost'}
      className="flex-1 h-20 flex flex-col items-center justify-center"
    >
      <span className="font-semibold">{en}</span>
      <Ur className="text-sm text-muted">{ur}</Ur>
    </Tap>
  );
  return (
    <div className="flex gap-2 p-1.5 rounded-3xl bg-slate-100 border border-line w-full">
      {opt('front', 'Front', 'سامنے', UI.showFront)}
      {opt('back', 'Back', 'پیچھے', UI.showBack)}
    </div>
  );
}

function SideMarker({ en, ur }) {
  return (
    <div className="flex flex-col items-center text-muted select-none" aria-hidden="true">
      <span className="text-xs font-bold tracking-widest">{en}</span>
      <Ur className="text-xs">{ur}</Ur>
    </div>
  );
}

export default function BodyScreen({ view, onView, onConfirm, initialZone }) {
  const [selected, setSelected] = useState(initialZone);
  const [hovered, setHovered] = useState(null);
  const zones = view === 'front' ? FRONT_ZONES : BACK_ZONES;
  const validSelected = zones.some((z) => z.id === selected) ? selected : null;
  const shown = hovered || validSelected;
  // Patient's right is on the viewer's left in the front view.
  const leftMarker = view === 'front' ? ['RIGHT', 'دایاں'] : ['LEFT', 'بایاں'];
  const rightMarker = view === 'front' ? ['LEFT', 'بایاں'] : ['RIGHT', 'دایاں'];

  return (
    <div className="flex-1 min-h-0 grid lg:grid-cols-[1fr_340px] gap-4 w-full max-w-6xl fade-in">
      <Card className="relative min-h-0 max-lg:h-[60vh] flex items-center justify-center gap-4 md:gap-10 px-4 py-4 bg-gradient-to-b from-white to-slate-50">
        <span className="absolute top-5 left-6 text-xs font-bold tracking-[0.2em] text-muted uppercase">
          {view === 'front' ? 'Anterior view' : 'Posterior view'}
        </span>
        <SideMarker en={leftMarker[0]} ur={leftMarker[1]} />
        <BodyFigure
          view={view}
          selected={validSelected}
          hovered={hovered}
          onSelect={setSelected}
          onHover={setHovered}
          className="h-full max-h-[680px] w-auto"
        />
        <SideMarker en={rightMarker[0]} ur={rightMarker[1]} />
      </Card>

      <div className="flex flex-col gap-4 min-h-0">
        <ViewToggle view={view} onView={onView} />

        <Card className="flex-1 min-h-0 px-6 py-4 flex flex-col justify-center" aria-live="polite">
          <span className="text-xs font-bold tracking-[0.2em] text-muted uppercase mb-2">Selected area</span>
          {shown ? (
            <div className="fade-in" key={shown}>
              <div className="flex items-center gap-3">
                <span className={`h-3.5 w-3.5 rounded-full ${validSelected === shown ? 'bg-pain' : 'bg-rose-300'}`} />
                <span className="text-3xl font-bold tracking-tight">{ZONE_LABELS[shown]}</span>
              </div>
              <Ur className="block text-3xl text-ink/80">{ZONE_UR[shown]}</Ur>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-muted">
              <MousePointerClick size={40} strokeWidth={1.5} aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-lg font-medium">{UI.chooseZone.en}</span>
                <Ur className="text-xl">{UI.chooseZone.ur}</Ur>
              </div>
            </div>
          )}
        </Card>

        <ConfirmButton disabled={!validSelected} onClick={() => onConfirm(validSelected)} />
      </div>
    </div>
  );
}
