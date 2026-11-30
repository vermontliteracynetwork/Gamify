import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowSquareOut, Check, CheckCircle, Circle, MapPin } from '@phosphor-icons/react';
import { data } from '../data';
import { RELEASE } from './release';
import { FOCUS_KEY, FOCUS_LISTS } from './focus';
import { PATH, type PathStop, type PathTask } from './path';

// My path (owner, 2026-11-30): the road to subscription ready as seven big
// stops, a "You are here" pin on the first stop with work left, and one
// "Next" task with a Go button, so she knows the one thing to do in five
// seconds (working memory: one next step beats a long list). Ticks share the
// same saved lists as Waiting on you, the release line and the checklists.
const WAITING_KEY = 'owner-waiting-done';
const RELEASE_KEY = 'release-checks';
const INK = '#1d1a33';
const GREEN = '#22b04a';
const PINK = '#f055a5';

export function usePathState() {
  const [waiting, setWaiting] = useState<string[] | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [lists, setLists] = useState<string[]>([]);
  useEffect(() => {
    void data.getSetting<string[]>(WAITING_KEY).then((v) => setWaiting(v ?? []));
    void data.getSetting<Record<string, boolean>>(RELEASE_KEY).then((v) => v && setChecks(v));
    void data.getSetting<string[]>(FOCUS_KEY).then((v) => v && setLists(v));
  }, []);
  const releaseDefault = (id: string) => RELEASE.flatMap((s) => s.items).find((i) => i.id === id)?.state === 'done';
  const listCount = (id: string) => {
    const l = FOCUS_LISTS.find((x) => x.id === id);
    return l ? { n: l.items.filter((x) => lists.includes(x.id)).length, of: l.items.length } : { n: 0, of: 0 };
  };
  const isDone = (t: PathTask) => {
    const s = t.source;
    if ('waiting' in s) return (waiting ?? []).includes(s.waiting);
    if ('release' in s) return checks[s.release] ?? releaseDefault(s.release);
    const c = listCount(s.list);
    return c.of > 0 && c.n === c.of;
  };
  const toggle = (t: PathTask) => {
    const s = t.source;
    if ('waiting' in s) {
      const cur = waiting ?? [];
      const next = cur.includes(s.waiting) ? cur.filter((x) => x !== s.waiting) : [...cur, s.waiting];
      setWaiting(next); void data.setSetting(WAITING_KEY, next);
    } else if ('release' in s) {
      const next = { ...checks, [s.release]: !isDone(t) };
      setChecks(next); void data.setSetting(RELEASE_KEY, next);
    }
  };
  const tasks = PATH.flatMap((st) => st.tasks);
  const next = tasks.find((t) => !isDone(t) && t.by !== 'claudia') ?? tasks.find((t) => !isDone(t));
  const here = PATH.findIndex((st) => st.tasks.some((t) => !isDone(t)));
  return { ready: waiting !== null, isDone, toggle, listCount, next, here, done: tasks.filter(isDone).length, total: tasks.length };
}

function Go({ to, label, big = false }: { to: string; label: string; big?: boolean }) {
  const cls = big
    ? 'min-h-14 px-6 rounded-full bg-[#6a45f0] text-white font-bold text-lg inline-flex items-center gap-2 no-underline border-[3px] border-[#1d1a33]'
    : 'w-11 h-11 shrink-0 rounded-full border-2 border-[#1d1a33] bg-white grid place-items-center text-[#1d1a33] no-underline';
  const inner = big ? <>Go{to.startsWith('http') ? <ArrowSquareOut weight="bold" size={20} /> : <ArrowRight weight="bold" size={20} />}</> : (to.startsWith('http') ? <ArrowSquareOut weight="bold" size={16} /> : <ArrowRight weight="bold" size={16} />);
  return to.startsWith('http')
    ? <a href={to} target="_blank" rel="noreferrer" className={cls} aria-label={`Go to: ${label}`} title="Go there">{inner}</a>
    : <Link to={to} className={cls} aria-label={`Go to: ${label}`} title="Go there">{inner}</Link>;
}

// The stop's badge: its icon on its color, a green check when every task is
// done, a pink ring when it is the stop she is on.
function Badge({ stop, state, size }: { stop: PathStop; state: 'done' | 'here' | 'ahead'; size: number }) {
  const I = stop.icon;
  return (
    <span className="rounded-full grid place-items-center shrink-0 border-[3px] border-[#1d1a33]" style={{ width: size, height: size, background: state === 'done' ? GREEN : stop.color, boxShadow: state === 'here' ? `0 0 0 5px ${PINK}` : undefined }}>
      {state === 'done' ? <Check weight="bold" size={size * 0.5} color="#fff" aria-hidden="true" /> : <I weight="fill" size={size * 0.5} color={INK} aria-hidden="true" />}
    </span>
  );
}

// Only the next step, big (for To do, Right now).
export function PathNext() {
  const p = usePathState();
  if (!p.ready || !p.next) return null;
  return (
    <section aria-label="Next on the development path" className="rounded-[1.25rem] border-[3px] border-[#1d1a33] p-5 grid sm:grid-cols-[1fr_auto] gap-4 items-center bg-[#fff1b8]" style={{ boxShadow: `0 5px 0 ${INK}` }}>
      <div className="grid gap-1 min-w-0">
        <p className="text-sm font-bold uppercase tracking-wide m-0">Next on the development path · {PATH[p.here].title}</p>
        <p className="text-xl font-bold leading-tight m-0">{p.next.label}</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Go to={p.next.to} label={p.next.label} big />
        {!('list' in p.next.source) && <button type="button" onClick={() => p.toggle(p.next!)} className="min-h-14 px-5 rounded-full bg-white border-[3px] border-[#1d1a33] font-bold text-lg inline-flex items-center gap-2"><CheckCircle weight="bold" size={22} />Done</button>}
      </div>
    </section>
  );
}

export function PathCard() {
  const p = usePathState();
  if (!p.ready) return null;
  const pct = Math.round((p.done / p.total) * 100);
  return (
    <div className="grid gap-8">
      {/* The one next thing, big. */}
      <section aria-labelledby="path-next" className="rounded-[1.5rem] border-[3px] border-[#1d1a33] p-5 sm:p-6 grid sm:grid-cols-[1fr_auto] gap-4 items-center" style={{ background: p.next ? '#fff1b8' : '#c8f0dc', boxShadow: `0 6px 0 ${INK}` }}>
        <div className="grid gap-1 min-w-0">
          <p id="path-next" className="text-sm font-bold uppercase tracking-wide m-0">{p.next ? `Next · stop ${p.here + 1} of ${PATH.length}: ${PATH[p.here].title}` : 'Subscription ready'}</p>
          <p className="text-2xl font-bold leading-tight m-0">{p.next ? p.next.label : 'Every stop is done. Gamify can take subscriptions.'}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="flex-1 h-3 rounded-full bg-white border-2 border-[#1d1a33] overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Development path"><span className="block h-full" style={{ width: `${pct}%`, background: GREEN }} /></span>
            <b className="tabular-nums">{p.done}/{p.total}</b>
          </div>
        </div>
        {p.next && (
          <div className="flex gap-2 flex-wrap">
            <Go to={p.next.to} label={p.next.label} big />
            {!('list' in p.next.source) && <button type="button" onClick={() => p.toggle(p.next!)} className="min-h-14 px-5 rounded-full bg-white border-[3px] border-[#1d1a33] font-bold text-lg inline-flex items-center gap-2"><CheckCircle weight="bold" size={22} />Done</button>}
          </div>
        )}
      </section>

      {/* The road: one stop per row, a thick line between them. */}
      <ol className="list-none p-0 m-0 grid" aria-label="Development path">
        {PATH.map((stop, i) => {
          const state = i < p.here || p.here < 0 ? 'done' : i === p.here ? 'here' : 'ahead';
          const n = stop.tasks.filter(p.isDone).length;
          return (
            <li key={stop.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4">
              <div className="flex flex-col items-center">
                <Badge stop={stop} state={state} size={64} />
                {i < PATH.length - 1 && <span className="flex-1 w-2 my-1 rounded-full min-h-6" style={{ background: state === 'done' ? GREEN : `repeating-linear-gradient(${INK} 0 8px, transparent 8px 16px)`, opacity: state === 'done' ? 1 : 0.3 }} aria-hidden="true" />}
              </div>
              <section aria-label={stop.title} className={`rounded-[1.25rem] border-[3px] p-4 mb-5 grid gap-3 content-start ${state === 'here' ? 'border-[#f055a5] bg-white' : 'border-[#1d1a33] bg-white'}`} style={{ boxShadow: `0 4px 0 ${state === 'here' ? PINK : INK}` }}>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold m-0">{stop.title}</h2>
                  {state === 'here' && <span className="rounded-full px-3 py-0.5 text-sm font-bold text-white inline-flex items-center gap-1" style={{ background: PINK }}><MapPin weight="fill" size={14} aria-hidden="true" />You are here</span>}
                  <span className="flex-1" />
                  <b className="tabular-nums">{n}/{stop.tasks.length}</b>
                </div>
                <p className="text-sm font-semibold text-[#57506e] m-0">{stop.why}</p>
                {state === 'done' ? (
                  <details><summary className="cursor-pointer font-bold text-sm" style={{ color: GREEN }}>All done</summary><Tasks stop={stop} p={p} /></details>
                ) : <Tasks stop={stop} p={p} />}
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Tasks({ stop, p }: { stop: PathStop; p: ReturnType<typeof usePathState> }) {
  return (
    <ul className="grid sm:grid-cols-2 gap-2 list-none p-0 m-0">
      {stop.tasks.map((t) => {
        const on = p.isDone(t);
        const list = 'list' in t.source ? p.listCount(t.source.list) : null;
        const body = <>{on ? <CheckCircle weight="fill" size={22} color={GREEN} aria-hidden="true" /> : <Circle weight="bold" size={22} aria-hidden="true" />}<span className={`flex-1 ${on ? 'line-through' : ''}`}>{t.label}</span>{list && <span className="text-sm tabular-nums">{list.n}/{list.of}</span>}{t.by === 'claudia' && !on && <span className="text-xs font-bold rounded-full px-2 py-0.5 bg-[#ddd6ff]">Claudia builds</span>}</>;
        const cls = `flex-1 min-h-11 rounded-[0.8rem] border-2 px-3 flex items-center gap-2 text-left font-semibold ${on ? 'border-transparent bg-[#c8f0dc]' : 'border-[#d6cff0] bg-white'}`;
        return (
          <li key={t.id} className="flex items-center gap-1.5">
            {list ? <span className={cls}>{body}</span> : <button type="button" role="checkbox" aria-checked={on} onClick={() => p.toggle(t)} className={cls}>{body}</button>}
            <Go to={t.to} label={t.label} />
          </li>
        );
      })}
    </ul>
  );
}

// The top of the portal home: the seven stops in a row and the next task,
// one tap from My path.
export function PathStrip({ open }: { open: () => void }) {
  const p = usePathState();
  if (!p.ready) return null;
  return (
    <section aria-label="Development path" className="rounded-[1.5rem] border-[3px] border-[#1d1a33] bg-white p-5 grid gap-4" style={{ boxShadow: `0 6px 0 ${INK}` }}>
      <div className="flex items-center gap-3 flex-wrap">
        <b className="text-xl">Development path</b>
        <span className="flex-1" />
        <b className="tabular-nums">{p.done}/{p.total}</b>
        <button type="button" onClick={open} className="min-h-11 px-4 rounded-full bg-[#6a45f0] text-white font-bold inline-flex items-center gap-1.5">Open the path<ArrowRight weight="bold" size={16} /></button>
      </div>
      <ol className="list-none p-0 m-0 flex items-start" aria-label="Stops">
        {PATH.map((stop, i) => {
          const state = i < p.here || p.here < 0 ? 'done' : i === p.here ? 'here' : 'ahead';
          return (
            <li key={stop.id} className="flex-1 min-w-0 flex flex-col items-center gap-1.5 relative">
              {i > 0 && <span className="absolute top-[1.4rem] right-1/2 w-full h-1.5 -z-0 rounded-full" style={{ background: i <= p.here || p.here < 0 ? GREEN : '#d6cff0' }} aria-hidden="true" />}
              <span className="relative z-10"><Badge stop={stop} state={state} size={44} /></span>
              <span className={`text-xs sm:text-sm text-center leading-tight ${state === 'here' ? 'font-bold' : 'font-semibold text-[#57506e]'}`}>{stop.title}</span>
            </li>
          );
        })}
      </ol>
      {p.next && <p className="m-0 font-semibold"><b>Next:</b> {p.next.label}</p>}
    </section>
  );
}
