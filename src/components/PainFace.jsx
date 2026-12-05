// Pictorial pain face, level 1 (calm) to 10 (worst possible). Clean line style on a tinted disc.

export function levelColor(level) {
  // teal -> amber -> rose, perceptually steady lightness
  const stops = [
    [1, [13, 148, 136]],
    [4, [101, 163, 13]],
    [6, [217, 119, 6]],
    [8, [234, 88, 12]],
    [10, [225, 29, 72]],
  ];
  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (level >= stops[i][0] && level <= stops[i + 1][0]) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const t = b[0] === a[0] ? 0 : (level - a[0]) / (b[0] - a[0]);
  const c = a[1].map((v, i) => Math.round(v + (b[1][i] - v) * t));
  return `rgb(${c.join(' ')})`;
}

export default function PainFace({ level, size = 72, tinted = true }) {
  const t = (level - 1) / 9;
  const color = levelColor(level);
  const mouthCtrl = 68 + 16 * (1 - 2 * t);
  const line = { stroke: color, strokeWidth: 5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill={tinted ? color : 'none'} fillOpacity="0.12" stroke={color} strokeWidth="4" />
      {/* eyes */}
      {level <= 2 ? (
        <g {...line}>
          <path d="M29 43 Q35 48 41 43" />
          <path d="M59 43 Q65 48 71 43" />
        </g>
      ) : level >= 7 ? (
        <g {...line}>
          <path d="M29 37 L40 43 L29 49" />
          <path d="M71 37 L60 43 L71 49" />
        </g>
      ) : (
        <g fill={color}>
          <circle cx="35" cy="43" r="4.5" />
          <circle cx="65" cy="43" r="4.5" />
        </g>
      )}
      {/* brows (pain = inner ends raised) */}
      {level >= 4 && (
        <g {...line} strokeWidth="4">
          <path d={`M27 ${31 + 3 * t} L41 ${29 - 5 * t}`} />
          <path d={`M73 ${31 + 3 * t} L59 ${29 - 5 * t}`} />
        </g>
      )}
      {/* mouth */}
      {level >= 9 ? (
        <path d={`M34 ${level === 10 ? 74 : 72} Q50 ${level === 10 ? 58 : 62} 66 ${level === 10 ? 74 : 72} Z`} fill={color} stroke={color} strokeWidth="4" strokeLinejoin="round" />
      ) : (
        <path d={`M33 68 Q50 ${mouthCtrl} 67 68`} {...line} />
      )}
    </svg>
  );
}
