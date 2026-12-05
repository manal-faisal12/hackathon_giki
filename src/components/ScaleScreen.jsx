import { useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import PainFace, { levelColor } from './PainFace.jsx';
import { LEVELS, levelPhrase, UI } from '../i18n/strings.js';
import { Tap, Ur, Card, ConfirmButton } from './ui.jsx';

export default function ScaleScreen({ onConfirm }) {
  const [level, setLevel] = useState(null);
  const [hover, setHover] = useState(null);
  const shown = hover ?? level;

  return (
    <div className="flex flex-col gap-4 w-full max-w-6xl my-auto fade-in">
      {/* Preview */}
      <Card className="px-6 md:px-8 py-3 flex items-center gap-6 md:gap-8 h-32" aria-live="polite">
        {shown ? (
          <>
            <PainFace level={shown} size={92} />
            <div className="flex items-baseline gap-4">
              <span className="text-6xl md:text-7xl font-black tabular-nums tracking-tighter" style={{ color: levelColor(shown) }}>
                {shown}
              </span>
              <span className="text-2xl text-muted font-medium">/ 10</span>
            </div>
            <div className="flex flex-col ml-auto items-end text-right">
              <span className="text-2xl font-bold tracking-tight">{LEVELS[shown].en}</span>
              <Ur className="text-2xl text-ink/80">{LEVELS[shown].ur}</Ur>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4 text-muted mx-auto">
            <MousePointerClick size={44} strokeWidth={1.5} aria-hidden="true" />
            <div className="flex flex-col">
              <span className="text-xl font-medium">{UI.chooseLevel.en}</span>
              <Ur className="text-2xl">{UI.chooseLevel.ur}</Ur>
            </div>
          </div>
        )}
      </Card>

      {/* Scale */}
      <div>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-3" role="radiogroup" aria-label="Pain level 1 to 10">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <Tap
              key={n}
              role="radio"
              aria-checked={level === n}
              selected={level === n}
              onClick={() => setLevel(n)}
              speak={levelPhrase(n)}
              label={`${n} — ${LEVELS[n].en}`}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(null)}
              className="h-28 flex flex-col items-center justify-center gap-1 pb-2"
              style={level === n ? { borderColor: levelColor(n), boxShadow: `0 0 0 4px ${levelColor(n)}33` } : undefined}
            >
              <PainFace level={n} size={44} />
              <span className="text-2xl font-bold tabular-nums">{n}</span>
              <span className="absolute bottom-0 left-0 right-0 h-1.5" style={{ background: levelColor(n) }} aria-hidden="true" />
            </Tap>
          ))}
        </div>
        <div className="flex justify-between mt-1 px-1 text-sm text-muted font-medium" aria-hidden="true">
          <span>No pain · <Ur>{LEVELS[1].ur}</Ur></span>
          <span>Worst possible · <Ur>{LEVELS[10].ur}</Ur></span>
        </div>
      </div>

      <div className="flex justify-center">
        <ConfirmButton className="max-w-md" disabled={!level} onClick={() => onConfirm(level)} />
      </div>
    </div>
  );
}
