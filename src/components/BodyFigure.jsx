import { useId } from 'react';
import { FRONT_ZONES, BACK_ZONES, SILHOUETTE, ZONE_LABELS } from '../logic/bodyZones.js';
import { zonePhrase } from '../i18n/strings.js';
import { useHoverActions, DWELL_MS } from './ui.jsx';

function SilhouetteShapes(props) {
  return SILHOUETTE.map((s, i) =>
    s.kind === 'ellipse' ? (
      <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...props} />
    ) : (
      <path key={i} d={s.d} transform={s.transform} {...props} />
    ),
  );
}

function Zone({ zone, clip, selected, hovered, onSelect, onHover, interactive }) {
  const { dwelling, guard, handlers } = useHoverActions(() => onSelect?.(zone.id), zonePhrase(zone.id), !interactive);
  const select = guard(() => onSelect(zone.id));
  const fill = selected ? '#e11d48' : hovered ? '#fda4af' : '#cbd5e1';
  // Limbs with their own outline are drawn as paths; everything else is a rect clipped to the body.
  const Shape = zone.d ? 'path' : 'rect';
  const geom = zone.d
    ? { d: zone.d, transform: zone.transform }
    : { x: zone.x, y: zone.y, width: zone.w, height: zone.h, clipPath: `url(#${clip})` };
  if (!interactive) {
    return <Shape {...geom} fill={fill} stroke={zone.d ? '#f8fafc' : 'none'} strokeWidth="2" />;
  }
  return (
    <Shape
      {...geom}
      fill={fill}
      stroke="#f8fafc"
      strokeWidth="3"
      role="button"
      tabIndex={0}
      aria-label={ZONE_LABELS[zone.id]}
      aria-pressed={selected}
      className={`cursor-pointer transition-[fill] duration-150 outline-none ${selected ? 'zone-selected' : ''} ${dwelling ? 'zone-dwelling' : ''}`}
      style={{ '--dwell-ms': `${DWELL_MS}ms` }}
      onClick={select}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      }}
      onPointerEnter={(e) => {
        onHover(zone.id);
        handlers.onPointerEnter(e);
      }}
      onPointerLeave={(e) => {
        onHover(null);
        handlers.onPointerLeave(e);
      }}
      onPointerDown={handlers.onPointerDown}
      onFocus={(e) => {
        onHover(zone.id);
        handlers.onFocus(e);
      }}
      onBlur={() => onHover(null)}
    />
  );
}

/** Front/back human silhouette with selectable, clipped zones. */
export default function BodyFigure({ view = 'front', selected, hovered, onSelect, onHover, interactive = true, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const clip = `body-${uid}`;
  const zones = view === 'front' ? FRONT_ZONES : BACK_ZONES;

  return (
    <svg viewBox="0 0 240 520" className={className} aria-label={`Body diagram, ${view} view`} role="group">
      <defs>
        <clipPath id={clip}>
          <SilhouetteShapes />
        </clipPath>
        <filter id={`${clip}-shadow`} x="-20%" y="-10%" width="140%" height="120%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* soft body shadow */}
      <g filter={`url(#${clip}-shadow)`}>
        <SilhouetteShapes fill="#cbd5e1" />
      </g>

      {zones.map((z) => (
        <Zone
          key={z.id}
          zone={z}
          clip={clip}
          selected={selected === z.id}
          hovered={hovered === z.id}
          onSelect={onSelect}
          onHover={onHover ?? (() => {})}
          interactive={interactive}
        />
      ))}

      {/* anatomical hints (non-interactive) */}
      <g pointerEvents="none" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" opacity="0.7">
        {view === 'front' ? (
          <>
            <path d="M92 112 Q106 118 118 114 M122 114 Q134 118 148 112" />
            <circle cx="120" cy="222" r="2.2" fill="#94a3b8" stroke="none" />
          </>
        ) : (
          <>
            <path d="M120 108 L120 280" strokeDasharray="3 5" />
            <path d="M84 126 Q92 150 106 152 M156 126 Q148 150 134 152" />
          </>
        )}
      </g>
    </svg>
  );
}
