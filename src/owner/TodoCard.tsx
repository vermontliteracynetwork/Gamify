import { type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, Lightning, ListChecks, MapTrifold, Siren, SquaresFour } from '@phosphor-icons/react';
import { DoLinks, ChecklistsCard, useUrgent } from './FocusCards';
import { PathCard, PathNext } from './PathCard';
import { TEAM } from './agents';

// To do: one place for everything only she can do (owner, 2026-11-30: "Put
// all of the things that I need to do in one centralized list ... Combine
// the my path, do first, and checklist, so it's like one thing. I need a
// simpler view of the tasks that I need right now"). Four tabs, Right now
// first: at most three urgent items, the one next step on the development
// path, and a short line of team asks. The other tabs hold the rest.
type Tab = 'now' | 'path' | 'checks' | 'all';
const TABS: { id: Tab; label: string; icon: typeof Siren }[] = [
  { id: 'now', label: 'Right now', icon: Lightning },
  { id: 'path', label: 'Development path', icon: MapTrifold },
  { id: 'checks', label: 'Checklists', icon: ListChecks },
  { id: 'all', label: 'Everything', icon: SquaresFour },
];

export default function TodoCard({ start = 'now', everything }: { start?: Tab; everything: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((x) => x.id === params.get('tab'))?.id ?? start) as Tab;
  const pick = (id: Tab) => { const next = new URLSearchParams(params); next.set('s', 'todo'); next.set('tab', id); setParams(next, { replace: true }); };
  return (
    <div className="grid gap-6">
      <div role="tablist" aria-label="To do" className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: I }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => pick(id)}
            className={`min-h-11 px-4 rounded-full border-2 font-bold inline-flex items-center gap-2 ${tab === id ? 'bg-[#ddd6ff] border-[#1d1a33]' : 'bg-white border-[#e8e3f7]'}`}>
            <I weight="bold" size={18} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      {tab === 'now' && <RightNow onAll={() => pick('all')} />}
      {tab === 'path' && <PathCard />}
      {tab === 'checks' && <ChecklistsCard />}
      {tab === 'all' && (
        <div className="grid gap-6">
          {everything}
          <TeamAsks />
        </div>
      )}
    </div>
  );
}

function RightNow({ onAll }: { onAll: () => void }) {
  const { urgent, tick, ready } = useUrgent();
  const asks = TEAM.flatMap((a) => a.needsYou.map((n) => ({ who: a.name, text: n.text })));
  return (
    <div className="grid gap-5 max-w-4xl">
      <section aria-labelledby="now-urgent" className="grid gap-3">
        <h2 id="now-urgent" className="text-xl font-bold m-0 flex items-center gap-2"><Siren weight="fill" size={22} color="#e0699b" aria-hidden="true" />Do these now</h2>
        {ready && !urgent.length && <p className="font-bold text-lg m-0 rounded-[1rem] bg-[#c8f0dc] p-4">Nothing urgent. Nice.</p>}
        <ol className="grid gap-3 list-none p-0 m-0">
          {urgent.slice(0, 3).map((w, i) => (
            <li key={w.id} className="grid sm:grid-cols-[auto_1fr_auto] gap-4 items-center rounded-[1.25rem] border-2 border-[#1d1a33] bg-[#ffd3e6] p-4">
              <span className="w-11 h-11 rounded-full bg-white border-2 border-[#1d1a33] grid place-items-center font-bold text-lg">{i + 1}</span>
              <div className="grid gap-2 min-w-0">
                <p className="font-bold text-lg leading-tight m-0">{w.title}</p>
                <DoLinks w={w} small />
                <details><summary className="cursor-pointer font-bold text-sm">How</summary><p className="text-sm font-semibold mt-1 mb-0">{w.how}</p></details>
              </div>
              <button type="button" onClick={() => tick(w.id)} className="min-h-12 px-5 rounded-full bg-white border-2 border-[#1d1a33] font-bold inline-flex items-center gap-2"><CheckCircle weight="bold" size={20} />Done</button>
            </li>
          ))}
        </ol>
      </section>
      <PathNext />
      {asks.length > 0 && (
        <p className="m-0 text-sm font-semibold text-[#52525b]">
          {asks.length} {asks.length === 1 ? 'question' : 'questions'} from the team are waiting in <button type="button" onClick={onAll} className="font-bold underline underline-offset-4 text-[#1d1a33]">Everything</button>.
        </p>
      )}
    </div>
  );
}

// What each agent needs from her, listed with everything else (not on the team page).
function TeamAsks() {
  const asks = TEAM.filter((a) => a.needsYou.length);
  if (!asks.length) return null;
  return (
    <section aria-labelledby="todo-team" className="grid gap-3">
      <h2 id="todo-team" className="text-lg font-bold m-0">From the team</h2>
      <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 list-none p-0 m-0 items-start">
        {asks.flatMap((a) => a.needsYou.map((n) => (
          <li key={`${a.id}-${n.text}`} className="rounded-[1rem] border border-[#e4e4e7] bg-white p-4 grid gap-1.5" style={{ borderTop: `4px solid ${a.color}` }}>
            <span className="text-xs font-bold uppercase tracking-wide text-[#71717a]">{a.name}</span>
            <span className="font-semibold leading-snug">{n.text}</span>
            {n.link && <a href={n.link} className="dash-link !px-0 justify-self-start" {...(n.link.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>Open</a>}
          </li>
        )))}
      </ul>
    </section>
  );
}
