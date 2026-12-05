import { useState } from 'react';

// Session pain trend: single series, y = pain 0–10, x = check-in order.
const W = 560;
const H = 220;
const PAD = { l: 40, r: 24, t: 20, b: 36 };
const INK = '#0f766e';

const fmtTime = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function TimelineChart({ timeline }) {
  const [hover, setHover] = useState(null);
  const n = timeline.length;
  const x = (i) => (n === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + (i * (W - PAD.l - PAD.r)) / (n - 1));
  const y = (v) => PAD.t + ((10 - v) * (H - PAD.t - PAD.b)) / 10;
  const pts = timeline.map((e, i) => [x(i), y(e.level)]);
  const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' ');
  const last = n - 1;

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
        aria-label={`Pain over this session: ${timeline.map((e) => e.level).join(', ')}`}>
        {/* recessive grid */}
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#1f2a37" strokeOpacity={v === 0 ? 0.25 : 0.08} />
            <text x={PAD.l - 10} y={y(v) + 5} textAnchor="end" fontSize="14" fill="#1f2a37" fillOpacity="0.55">{v}</text>
          </g>
        ))}
        {timeline.map((e, i) => (
          <text key={i} x={x(i)} y={H - 10} fontSize="13"
            textAnchor={n > 1 && i === 0 ? 'start' : n > 1 && i === n - 1 ? 'end' : 'middle'} fill="#1f2a37" fillOpacity="0.55">
            {fmtTime(e.time)}
          </text>
        ))}
        {n > 1 && <path d={d} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {pts.map(([px, py], i) => (
          <g key={i}>
            <circle cx={px} cy={py} r={hover === i ? 7 : 5} fill={INK} stroke="#fff" strokeWidth="2" />
            {/* larger invisible hit target */}
            <circle cx={px} cy={py} r="22" fill="transparent" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />
          </g>
        ))}
        {/* direct label on the latest point only */}
        {hover === null && n > 0 && (
          <text x={pts[last][0]} y={pts[last][1] - 14} textAnchor="middle" fontSize="16" fontWeight="700" fill="#1f2a37">
            {timeline[last].level}
          </text>
        )}
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={pts[hover][0]} x2={pts[hover][0]} y1={PAD.t} y2={H - PAD.b} stroke="#1f2a37" strokeOpacity="0.2" />
            <rect x={Math.min(pts[hover][0] + 10, W - 120)} y={Math.max(pts[hover][1] - 44, 2)} width="108" height="38" rx="8" fill="#1f2a37" />
            <text x={Math.min(pts[hover][0] + 64, W - 66)} y={Math.max(pts[hover][1] - 20, 26)} textAnchor="middle" fontSize="14" fill="#fff">
              {`${timeline[hover].level}/10 · ${fmtTime(timeline[hover].time)}`}
            </text>
          </g>
        )}
      </svg>
      {/* text equivalent (table view) */}
      <figcaption className="text-center text-lg font-semibold text-ink/80 mt-1">
        {timeline.map((e) => e.level).join(' → ')}
      </figcaption>
    </figure>
  );
}
