import { ArrowSquareOut, EnvelopeSimple, Newspaper, Star, WarningCircle } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { BRIEF_SCHEDULE, BRIEF_URL, asksByKind, briefTodos } from './brief';
import { WAITING } from './waiting';

const RED = '#c8102e';
const KIND: Record<string, string> = { setup: 'Setup', decide: 'Decide', money: 'Money', legal: 'Legal', people: 'People' };

// The Morning Brief in the Developer Portal (owner, 2026-12-04): her to-dos
// under a red header with stars, urgent ones with a warning mark, the asks by
// kind as bars, and the full interactive brief one tap away.
export default function BriefCard() {
  const todos = briefTodos();
  const kinds = asksByKind();
  const max = Math.max(1, ...kinds.map(([, n]) => n));
  return (
    <div className="grid gap-6">
      <section className="dash-card" aria-labelledby="brief-h">
        <div className="flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-3">
            <span className="dash-icon" aria-hidden="true"><Newspaper size={24} weight="duotone" /></span>
            <div><h2 id="brief-h" className="m-0 font-bold text-lg">Today's brief</h2><p className="m-0 text-sm text-[#52525b] flex items-center gap-1"><EnvelopeSimple size={16} aria-hidden="true" />{BRIEF_SCHEDULE}</p></div>
          </div>
          <a href={BRIEF_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-[#6a45f0] text-white font-bold no-underline">Open the full brief<ArrowSquareOut size={18} aria-hidden="true" /></a>
        </div>
      </section>
      <section className="dash-card" aria-labelledby="brief-todo-h" style={{ borderTopColor: RED }}>
        <h2 id="brief-todo-h" className="m-0 font-bold text-lg flex items-center gap-2" style={{ color: RED }}><Star size={24} weight="fill" aria-hidden="true" />Your to-dos today</h2>
        {todos.length ? (
          <ul className="grid gap-3 list-none p-0 m-0">
            {todos.map((t) => (
              <li key={t.text} className="flex gap-3 items-start rounded-xl border-2 p-3" style={{ borderColor: RED }}>
                <span className="flex gap-1 pt-0.5" aria-hidden="true">{t.urgent && <WarningCircle size={22} weight="fill" color={RED} />}<Star size={22} weight="fill" color={RED} /></span>
                <span className="grid gap-0.5">
                  <span className="font-bold" style={{ color: RED }}>{t.text}{t.urgent && <span className="ml-2 inline-block rounded-full px-2 text-xs text-white align-middle" style={{ background: RED }}>Urgent</span>}</span>
                  <span className="text-sm text-[#52525b]">{t.why}</span>
                  {t.to && <Link to={t.to} className="text-sm font-bold">Do it</Link>}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="m-0 font-bold">Nothing pressing today.</p>}
      </section>
      <section className="dash-card" aria-labelledby="brief-asks-h">
        <h2 id="brief-asks-h" className="m-0 font-bold text-lg">Asks waiting for you: {WAITING.length}</h2>
        <div className="grid gap-2">
          {kinds.map(([k, n]) => (
            <div key={k} className="grid items-center gap-2 text-sm" style={{ gridTemplateColumns: '5rem minmax(0,1fr) 2rem' }}>
              <span className="font-semibold">{KIND[k] ?? k}</span>
              <span className="h-3 rounded-full bg-[#ede9fe]"><span className="block h-3 rounded-full bg-[#6a45f0]" style={{ width: `${(n / max) * 100}%` }} /></span>
              <b className="text-right tabular-nums">{n}</b>
            </div>
          ))}
        </div>
        <Link to="/owner?s=todo" className="text-sm font-bold">See every ask in To do</Link>
      </section>
    </div>
  );
}
