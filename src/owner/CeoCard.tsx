import DashEmpty from './DashEmpty';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowSquareOut, Crown, PaperPlaneRight } from '@phosphor-icons/react';
import { supabase } from '../data/supabase';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { Button, fieldClasses } from '../ui/kit';
import { VT_ADVISOR_UPDATED, VT_REMINDERS } from './vermont';
import { data } from '../data';
import { useAsync } from '../data/hooks';
import { WAITING } from './waiting';
import { TEAM } from './agents';
import { usePathState } from './PathCard';
import { useOwnerStats } from './DevCards';
import { POSTS, shownStatus, type Decision } from './marketing/plan';

// The CEO Agent (owner, 2026-11-24: "built into my development portal").
// Talks to api/ceo.ts, which runs the vendored CEO Agent engine on the
// server so no AI key ever reaches the browser. Tap a department to ask its
// head directly ("@marketing ..."); anything else goes to the CEO.
interface Dept { department: string; agents: { id: string; name: string; title: string; reportsTo: string }[] }
interface Status { configured: boolean; agentName?: string; costMode?: string; paidKey?: boolean; departments?: Dept[] }
interface Turn { role: 'user' | 'assistant'; content: string; who?: string }
type View = { k: 'loading' } | { k: 'offline' } | { k: 'owner' } | { k: 'ready'; s: Status };

const SAVE_KEY = 'gamify-ceo-chat';
const DEPTS = ['executive', 'finance', 'operations', 'technology', 'marketing', 'people', 'legal'];

async function token(): Promise<string | null> {
  if (!supabase) return null;
  return (await supabase.auth.getSession()).data.session?.access_token ?? null;
}

function loadTurns(): Turn[] {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) ?? '[]') as Turn[]; } catch { return []; }
}

// The CEO's full update, always on top (owner, 2026-11-30: "CEO agent should
// give me a full update all the time"): built from the portal's own numbers,
// so it shows even before the AI key is in. The Ask button sends it to the
// CEO Agent for a written briefing.
function useBrief(): string[] {
  const path = usePathState();
  const { stats, accounts } = useOwnerStats();
  const { value: done = [] } = useAsync(() => data.getSetting<string[]>('owner-waiting-done').then((v) => v ?? []));
  const { value: reports = [] } = useAsync(() => data.listFeedback());
  const { value: meta = {} } = useAsync(() => data.getSetting<Record<string, { status: string }>>('feedback-meta').then((v) => v ?? {}));
  const { value: decisions = {} } = useAsync(() => data.getSetting<Record<string, Decision>>('marketing-decisions').then((v) => v ?? {}));
  const open = WAITING.filter((w) => !done.includes(w.id));
  const urgent = open.filter((w) => w.urgent);
  const tiers = stats?.tiers ?? {};
  const paid = (tiers.plus ?? 0) + (tiers.pro ?? 0) + (tiers.homeschool ?? 0) + (tiers.school ?? 0);
  const fresh = reports.filter((r) => (meta[r.id]?.status ?? 'new') === 'new').length;
  const posts = POSTS.filter((p) => shownStatus(p, decisions) === 'needs-ok').length;
  const asks = TEAM.reduce((n, a) => n + a.needsYou.length, 0);
  const tests = accounts?.filter((a) => a.test).length ?? 0;
  return [
    `To do: ${open.length} open${urgent.length ? `, ${urgent.length} urgent (${urgent.map((w) => w.title).join('; ')})` : ', nothing urgent'}.`,
    `Development path: ${path.done} of ${path.total} done${path.next ? `. Next: ${path.next.label}` : ''}.`,
    stats ? `Teachers: ${stats.teachers} signed up, ${paid} on a paid plan${tests ? ` (not counting ${tests} test ${tests === 1 ? 'account' : 'accounts'})` : ''}. Students: ${stats.students}. Answers: ${stats.answers.toLocaleString()}.` : 'Teachers: the cloud numbers show once you are signed in on the live site.',
    `Tell Gamify: ${fresh} new ${fresh === 1 ? 'report' : 'reports'}. Marketing: ${posts} ${posts === 1 ? 'post waits' : 'posts wait'} for your OK.`,
    `Team: ${TEAM.filter((a) => a.status === 'working').length} agents working; ${asks} ${asks === 1 ? 'question' : 'questions'} for you in To do.`,
  ];
}

function Brief({ lines, onAsk }: { lines: string[]; onAsk?: () => void }) {
  return (
    <section className="dash-card" aria-labelledby="ceo-brief">
      <div className="dash-card-head">
        <h2 id="ceo-brief" className="font-bold text-lg m-0 flex items-center gap-2"><Crown weight="fill" size={20} aria-hidden="true" />Full update</h2>
        <span className="dash-tag">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>
      <ul className="grid gap-2 list-none p-0 m-0">{lines.map((l) => <li key={l} className="flex gap-2 text-sm font-medium leading-snug"><span className="dash-dot mt-2" aria-hidden="true" />{l}</li>)}</ul>
      {onAsk && <Button variant="primary" size="sm" className="justify-self-start" onClick={onAsk}>Ask the CEO what to do next</Button>}
    </section>
  );
}

export default function CeoCard() {
  const brief = useBrief();
  const [view, setView] = useState<View>({ k: 'loading' });
  const [turns, setTurns] = useState<Turn[]>(loadTurns);
  const [params] = useSearchParams();
  // The Astrology page's Ask button opens here with @astrology_advisor ready.
  const [draft, setDraft] = useState(() => (params.get('ask') ? `@${params.get('ask')} ` : ''));
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void (async () => {
      const tok = await token();
      if (!tok) { setView({ k: supabase ? 'owner' : 'offline' }); return; }
      try {
        const res = await fetch('/api/ceo', { headers: { Authorization: `Bearer ${tok}` } });
        if (res.status === 401) { setView({ k: 'owner' }); return; }
        if (!res.ok || !res.headers.get('content-type')?.includes('json')) { setView({ k: 'offline' }); return; }
        setView({ k: 'ready', s: (await res.json()) as Status });
      } catch { setView({ k: 'offline' }); }
    })();
  }, []);

  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(turns.slice(-40))); } catch { /* private window */ }
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [turns]);

  async function send() {
    const message = draft.trim();
    if (!message || busy) return;
    const history = turns.map(({ role, content }) => ({ role, content }));
    setTurns((x) => [...x, { role: 'user', content: message }]);
    setDraft('');
    setBusy(true);
    try {
      const res = await fetch('/api/ceo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${(await token()) ?? ''}` },
        body: JSON.stringify({ message, history }),
      });
      const out = (await res.json().catch(() => ({}))) as { status?: string; text?: string; agentName?: string; userMessage?: string };
      setTurns((x) => [...x, out.status === 'ok' && out.text
        ? { role: 'assistant', content: out.text, who: out.agentName }
        : { role: 'assistant', content: out.userMessage ?? t('ceo.failed'), who: t('ceo.system') }]);
    } catch {
      setTurns((x) => [...x, { role: 'assistant', content: t('ceo.failed'), who: t('ceo.system') }]);
    } finally {
      setBusy(false);
      box.current?.focus();
    }
  }

  function ask(dept: string) {
    setDraft((d) => `@${dept} ${d.replace(/^@\S+\s*/, '')}`);
    box.current?.focus();
  }

  if (view.k !== 'ready') {
    const msg: Record<string, StringKey> = { loading: 'owner.loading', offline: 'ceo.offline', owner: 'ceo.ownerOnly' };
    return <div className="grid gap-6"><Brief lines={brief} /><section className="dash-card"><DashEmpty text={t(msg[view.k])} icon={Crown} /></section></div>;
  }
  const s = view.s;
  if (!s.configured) return <div className="grid gap-6"><Brief lines={brief} /><section className="dash-card"><DashEmpty text={t('ceo.notConfigured')} icon={Crown} /></section></div>;
  const live = new Set((s.departments ?? []).map((d) => d.department));
  const count = (s.departments ?? []).reduce((n, d) => n + d.agents.length, 0);

  return (
    <div className="grid gap-6">
      <Brief lines={brief} onAsk={() => { setDraft(`@ceo_agent Here is today's update:\n${brief.join('\n')}\nWhat are the three most important things I should do next, and why?`); box.current?.focus(); }} />
      <section className="dash-card" aria-labelledby="ceo-team">
        <div className="dash-card-head">
          <h2 id="ceo-team" className="font-bold text-lg flex items-center gap-2 m-0"><Crown weight="fill" size={22} aria-hidden="true" />{s.agentName}</h2>
          <span className="dash-tag">{s.paidKey ? t('ceo.paid', { mode: s.costMode ?? '' }) : t('ceo.free')}</span>
        </div>
        <p className="dash-sub m-0">{t('ceo.team', { count })}</p>
        {!s.paidKey && <p className="text-sm font-semibold m-0">{t('ceo.addKey')}</p>}
        <ul className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={t('ceo.askDept')}>
          {DEPTS.filter((d) => live.has(d)).map((d) => (
            <li key={d}><Button size="sm" onClick={() => ask(d === 'executive' ? 'ceo_agent' : d)}>{t(`ceo.dept.${d}` as StringKey)}</Button></li>
          ))}
          <li><Button size="sm" onClick={() => ask('vermont_business_advisor')}>{t('ceo.vermontAsk')}</Button></li>
          <li><Button size="sm" onClick={() => ask('astrology_advisor')}>{t('ceo.astroAsk')}</Button></li>
          <li><Button size="sm" onClick={() => ask('affiliate_advisor')}>{t('ceo.affAsk')}</Button></li>
        </ul>
      </section>

      <section className="dash-card" aria-labelledby="ceo-chat">
        <div className="dash-card-head">
          <h2 id="ceo-chat" className="font-bold text-lg m-0">{t('ceo.chat')}</h2>
          {turns.length > 0 && <button type="button" className="dash-link" onClick={() => setTurns([])}>{t('ceo.clear')}</button>}
        </div>
        <div className="grid gap-3 max-h-[50vh] overflow-y-auto" aria-live="polite">
          {turns.length === 0 && <p className="dash-empty m-0">{t('ceo.empty')}</p>}
          {turns.map((m, i) => (
            <div key={i} className={`rounded-input border-std p-3 ${m.role === 'user' ? 'bg-surface border-border-soft justify-self-end max-w-[85%]' : 'border-border max-w-[95%]'}`}>
              {m.role === 'assistant' && <p className="dash-tag m-0 mb-1">{m.who}</p>}
              <p className="whitespace-pre-wrap text-sm font-medium m-0">{m.content}</p>
            </div>
          ))}
          {busy && <p className="dash-empty m-0">{t('ceo.thinking')}</p>}
          <div ref={end} />
        </div>
        <form className="flex gap-2 items-end" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <textarea ref={box} value={draft} rows={2} maxLength={8000} aria-label={t('ceo.message')} placeholder={t('ceo.placeholder')}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
            className={fieldClasses('md', 'flex-1 resize-none')} />
          <Button variant="primary" type="submit" disabled={busy || !draft.trim()} aria-label={t('ceo.send')}><PaperPlaneRight size={20} aria-hidden="true" /></Button>
        </form>
      </section>

      <section className="dash-card" aria-labelledby="ceo-vt">
        <div className="dash-card-head">
          <h2 id="ceo-vt" className="font-bold text-lg m-0">{t('ceo.vermont')}</h2>
          <span className="dash-tag">{t('ceo.vermontUpdated', { date: VT_ADVISOR_UPDATED })}</span>
        </div>
        <p className="dash-sub m-0">{t('ceo.vermontNote')}</p>
        <ul className="grid gap-3 list-none p-0 m-0">
          {VT_REMINDERS.map((r) => (
            <li key={r.id} className="rounded-input border-std border-border p-3 grid gap-1">
              <p className="dash-tag m-0">{r.when}</p>
              <p className="font-bold m-0">{r.title}</p>
              <p className="text-sm font-medium m-0">{r.detail}</p>
              <p className="text-sm font-semibold text-muted m-0"><span className="font-bold">{t('ceo.vermontCheck')} </span>{r.check}</p>
              <a href={r.source} target="_blank" rel="noreferrer" className="dash-link justify-self-start">{t('ceo.vermontSource')}<ArrowSquareOut size={14} aria-hidden="true" /></a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
