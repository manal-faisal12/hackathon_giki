// Rule-based urgency triage. Deterministic and explainable.
//
// score = zone base risk + severity bonus + answer points + worsening bonus
//   RED    : any red-flag answer, OR score >= 6
//   YELLOW : score >= 3
//   GREEN  : otherwise

export const ZONE_BASE_RISK = {
  chest: 1,
  head: 1,
  upperBack: 1,
};

export const THRESHOLDS = { red: 6, yellow: 3 };

export const LEVELS = {
  green: { key: 'green', icon: '🏠', dot: '🟢', title: 'Can wait — see a GP', short: 'Can wait' },
  yellow: { key: 'yellow', icon: '🩺', dot: '🟡', title: 'See a doctor today', short: 'Today' },
  red: { key: 'red', icon: '🚑', dot: '🔴', title: 'Go to emergency now', short: 'Emergency' },
};

export function severityPoints(level) {
  if (level >= 8) return 2;
  if (level >= 5) return 1;
  return 0;
}

/** Worsening: latest re-check is at least 2 higher than the first entry. */
export function isWorsening(timeline) {
  if (!timeline || timeline.length < 2) return false;
  return timeline[timeline.length - 1].level - timeline[0].level >= 2;
}

/**
 * @param {{ zone: string, timeline: {level:number}[], answers: object[] }} session
 */
export function triage({ zone, timeline = [], answers = [] }) {
  const latest = timeline.length ? timeline[timeline.length - 1].level : 0;
  const reasons = [];

  const base = ZONE_BASE_RISK[zone] ?? 0;
  const sev = severityPoints(latest);
  const ans = answers.reduce((sum, a) => sum + (a.points || 0), 0);
  const worse = isWorsening(timeline) ? 1 : 0;
  const score = base + sev + ans + worse;

  if (base) reasons.push(`High-risk area (+${base})`);
  if (sev) reasons.push(`Pain level ${latest}/10 (+${sev})`);
  for (const a of answers) if (a.points) reasons.push(`${a.concern || a.prompt} (+${a.points})`);
  if (worse) reasons.push('Pain getting worse during session (+1)');

  const redFlags = answers.filter((a) => a.redFlag).map((a) => a.redFlag);

  let level = 'green';
  if (redFlags.length || score >= THRESHOLDS.red) level = 'red';
  else if (score >= THRESHOLDS.yellow) level = 'yellow';

  return { level, ...LEVELS[level], score, redFlags, reasons };
}
