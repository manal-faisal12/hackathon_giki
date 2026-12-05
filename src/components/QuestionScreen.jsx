import { useState } from 'react';
import { Check, X, CircleHelp } from 'lucide-react';
import { getNode } from '../logic/decisionTree.js';
import { optionPhrase } from '../audio/phrases.js';
import { UI } from '../i18n/strings.js';
import Icon from './Icon.jsx';
import { Tap, Ur, Card } from './ui.jsx';

// Mini belly map with the chosen region highlighted (front view: patient's right on viewer's left).
const QUAD = {
  UR: { x: 10, y: 10 },
  UL: { x: 50, y: 10 },
  LR: { x: 10, y: 50 },
  LL: { x: 50, y: 50 },
};

function QuadrantIcon({ region }) {
  const q = QUAD[region];
  return (
    <svg width="72" height="72" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="8" y="8" width="84" height="84" rx="22" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2.5" />
      <line x1="50" y1="12" x2="50" y2="88" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3 4" />
      <line x1="12" y1="50" x2="88" y2="50" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3 4" />
      {q ? (
        <rect x={q.x + 4} y={q.y + 4} width="32" height="32" rx="10" fill="#e11d48" />
      ) : (
        <circle cx="50" cy="50" r="17" fill="#e11d48" />
      )}
      <circle cx="50" cy="50" r="2.5" fill="#64748b" />
    </svg>
  );
}

const ANSWERS = [
  { id: 'yes', phrase: UI.yes, Icon: Check, cls: 'bg-emerald-50 text-emerald-600 ring-emerald-100', border: 'hover:border-emerald-400' },
  { id: 'unsure', phrase: UI.unsure, Icon: CircleHelp, cls: 'bg-slate-100 text-slate-500 ring-slate-200', border: '' },
  { id: 'no', phrase: UI.no, Icon: X, cls: 'bg-rose-50 text-rose-600 ring-rose-100', border: 'hover:border-rose-400' },
];

export default function QuestionScreen({ zone, nodeId, answeredCount, onAnswer }) {
  const node = getNode(zone, nodeId);
  const [chosen, setChosen] = useState(null);
  const choose = (id) => {
    setChosen(id);
    onAnswer(id);
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-5xl my-auto fade-in" key={nodeId}>
      <Card className="px-6 py-4 flex flex-col md:flex-row items-center gap-6">
        <span className="grid place-items-center h-24 w-24 shrink-0 rounded-[1.75rem] bg-brand-soft text-brand-dark ring-4 ring-brand-soft/50">
          <Icon name={node.icon} size={48} strokeWidth={1.5} />
        </span>
        <div className="flex flex-col gap-1 w-full">
          <span className="text-xs font-bold tracking-[0.2em] text-muted uppercase">Question {answeredCount + 1}</span>
          <Ur className="text-3xl font-bold text-ink leading-[1.8]">{node.ur}</Ur>
          <p className="text-lg text-muted" id="question-prompt">{node.prompt}</p>
        </div>
      </Card>

      {node.type === 'choice' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4" role="group" aria-labelledby="question-prompt">
          {node.options.map((o) => (
            <Tap key={o.id} onClick={() => choose(o.id)} selected={chosen === o.id} speak={optionPhrase(o)} label={o.label}
              className="h-40 flex flex-col items-center justify-center gap-0">
              <QuadrantIcon region={o.visual} />
              <span className="font-semibold">{o.label}</span>
              <Ur className="text-base text-muted">{o.ur}</Ur>
            </Tap>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5" role="group" aria-labelledby="question-prompt">
          {ANSWERS.map(({ id, phrase, Icon: I, cls, border }) => (
            <Tap key={id} onClick={() => choose(id)} selected={chosen === id} speak={phrase} label={phrase.en}
              className={`h-40 flex flex-col items-center justify-center gap-1 group ${border}`}>
              <span className={`grid place-items-center h-16 w-16 rounded-full ring-4 ${cls} transition-transform group-hover:scale-105`}>
                <I size={36} strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className="text-xl font-bold">{phrase.en}</span>
              <Ur className="text-xl text-ink/70 -mt-2">{phrase.ur}</Ur>
            </Tap>
          ))}
        </div>
      )}
    </div>
  );
}
