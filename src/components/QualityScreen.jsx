import { useState } from 'react';
import { QUALITIES } from '../i18n/strings.js';
import { qualityPhrase } from '../audio/phrases.js';
import Icon from './Icon.jsx';
import { Tap, Ur } from './ui.jsx';

export const TONES = {
  orange: 'bg-orange-50 text-orange-600 ring-orange-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
};

export default function QualityScreen({ onSelect }) {
  const [chosen, setChosen] = useState(null);
  return (
    <div className="grid md:grid-cols-2 gap-4 w-full max-w-5xl my-auto fade-in">
      {QUALITIES.map((q) => (
        <Tap
          key={q.id}
          onClick={() => {
            setChosen(q.id);
            onSelect(q.id);
          }}
          selected={chosen === q.id}
          speak={qualityPhrase(q)}
          label={q.en}
          className="h-36 flex items-center gap-5 px-6 text-left group"
        >
          <span className={`grid place-items-center h-20 w-20 shrink-0 rounded-3xl ring-4 ${TONES[q.tone]} transition-transform group-hover:scale-105`}>
            <Icon name={q.icon} size={40} strokeWidth={1.75} />
          </span>
          <span className="flex flex-col">
            <span className="text-2xl font-bold tracking-tight">{q.en}</span>
            <span className="text-muted">{q.desc}</span>
            <Ur className="text-xl text-ink/80 leading-[1.7]">{q.ur}</Ur>
          </span>
        </Tap>
      ))}
    </div>
  );
}
