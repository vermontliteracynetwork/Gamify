import { useEffect, useMemo, useState } from 'react';
import { ArrowSquareOut, CaretDown, CheckCircle, Circle, Copy, CursorClick, CurrencyDollar, Handshake, Plus, Trash, UserPlus, Users, Wallet } from '@phosphor-icons/react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { data, newId } from '../data';
import { useAsync } from '../data/hooks';
import { supabase } from '../data/supabase';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { Button, fieldClasses } from '../ui/kit';
import { AXIS, ChartContainer, ChartTooltip, ChartTooltipContent, useChartAnimate } from '../ui/chart';
import { AFFILIATE, cleanCode, validCode } from '../affiliate/program';
import { estimate, money, sumSince, type DayCount } from '../affiliate/stats';
import type { LedgerRow } from './books/model';

// The owner's Affiliates page (/owner?s=affiliates; owner, 2026-11-25,
// redesigned 2026-11-30 after her two dashboard references): the program in
// six numbers, new applications to approve in one tap, a ranked roster with a
// detail panel per affiliate (like a profile page), payouts, then the terms.
// The roster and payouts are saved with her settings and mirrored to the
// cloud (0020) so each affiliate sees their own dashboard.
export { estimate };
export interface Affiliate {
  id: string; name: string; email: string; platform: string; handle: string; code: string;
  status: 'applied' | 'approved' | 'paused' | 'ended'; joined: string; w9: boolean; agreement: boolean; notes: string;
}
interface Payout { id: string; affiliate: string; date: string; amount: number; method: string }
interface CodeStats { code: string; signups: number; paid: number; tiers: Record<string, number> | null; first: string; last: string }
interface Click extends DayCount { code: string }

const today = () => new Date().toLocaleDateString('en-CA');
const blank = (): Omit<Affiliate, 'id'> => ({ name: '', email: '', platform: 'TikTok', handle: '', code: '', status: 'approved', joined: today(), w9: false, agreement: false, notes: '' });
const PLATFORMS = ['TikTok', 'Instagram', 'YouTube', 'Facebook', 'Pinterest', 'Blog or newsletter'];
const STATUS_COLOR: Record<Affiliate['status'], string> = { applied: '#fff1b8', approved: '#c8f0dc', paused: '#e4e4e7', ended: '#ffd3e6' };

function useSaved<T>(key: string, empty: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(empty);
  useEffect(() => { void data.getSetting<T>(key).then((x) => { if (x != null) setV(x); }); }, [key]);
  return [v, (next: T) => { setV(next); void data.setSetting(key, next); }];
}

// Keep the cloud copy in step, so the affiliate's own dashboard can find them.
async function syncCloud(a: Affiliate) {
  if (!supabase || !a.email || a.status === 'applied') return;
  try { await supabase.rpc('owner_set_affiliate', { c: a.code, email: a.email, st: a.status }); } catch { /* 0020 not run yet */ }
}

// "Affiliate application: Name <email>, role, Platform @handle, audience N. About: ..."
function parseApplication(details: string) {
  const m = details.match(/^Affiliate application: (.+?) <([^>]+)>, ([^,]+), (\S+(?: or newsletter)?) ([^,]+), audience ([^.]+)\./);
  return m ? { name: m[1], email: m[2], role: m[3], platform: m[4], handle: m[5].trim(), audience: m[6] } : null;
}

export default function AffiliatesCard() {
  const animate = useChartAnimate();
  const [list, saveList] = useSaved<Affiliate[]>('owner-affiliates', []);
  const [payouts, savePayouts] = useSaved<Payout[]>('owner-affiliate-payouts', []);
  const [ledger, saveLedger] = useSaved<LedgerRow[]>('owner-ledger', []);
  const [stats, setStats] = useState<CodeStats[] | null>(null);
  const [clicks, setClicks] = useState<Click[]>([]);
  const [problem, setProblem] = useState('');
  const [draft, setDraft] = useState(blank());
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [pay, setPay] = useState<{ affiliate: string; amount: number; method: string }>({ affiliate: '', amount: 0, method: 'Bank transfer' });
  const [copied, setCopied] = useState('');
  const { value: reports = [] } = useAsync(() => data.listFeedback());
  const field = fieldClasses('md');

  useEffect(() => {
    if (!supabase) { setProblem(t('aff.noCloud')); return; }
    void (async () => {
      if (!(await supabase.auth.getSession()).data.session) { setProblem(t('owner.statsSignIn')); return; }
      const { data: d, error } = await supabase.rpc('owner_referrals');
      if (error) setProblem(t('aff.setup')); else setStats(d as CodeStats[]);
      const c = await supabase.rpc('owner_affiliate_clicks');
      if (!c.error) setClicks((c.data as Click[]) ?? []);
    })();
  }, []);

  const byCode = useMemo(() => new Map((stats ?? []).map((s) => [s.code, s])), [stats]);
  const paidTo = (id: string) => payouts.filter((p) => p.affiliate === id).reduce((n, p) => n + p.amount, 0);
  const clicksFor = (code: string, days = 30) => sumSince(clicks.filter((c) => c.code === code), days);
  const code = cleanCode(draft.code || draft.handle);
  const taken = list.some((a) => a.code === code);
  const ok = draft.name.trim() && validCode(code) && !taken;
  const link = (c: string) => `${window.location.origin}/a/${c}`;
  const unknown = (stats ?? []).filter((s) => !list.some((a) => a.code === s.code));

  // Ranked by paid subscribers, then sign-ups.
  const rows = list.map((a) => {
    const s = byCode.get(a.code);
    const earned = estimate(s?.tiers ?? null);
    return { a, signups: s?.signups ?? 0, paid: s?.paid ?? 0, clicks: clicksFor(a.code), earned, owed: Math.max(0, earned - paidTo(a.id)) };
  }).sort((x, y) => y.paid - x.paid || y.signups - x.signups);
  const totals = rows.reduce((t2, r) => ({ clicks: t2.clicks + r.clicks, signups: t2.signups + r.signups, paid: t2.paid + r.paid, earned: t2.earned + r.earned, owed: t2.owed + r.owed }), { clicks: 0, signups: 0, paid: 0, earned: 0, owed: 0 });
  const active = list.filter((a) => a.status === 'approved').length;
  const applications = reports.filter((r) => r.kind === 'affiliate').map((r) => ({ r, app: parseApplication(r.details) })).filter((x) => x.app && !list.some((a) => a.email.toLowerCase() === x.app!.email.toLowerCase())).reverse();

  function add() {
    if (!ok) return;
    const a: Affiliate = { ...draft, name: draft.name.trim(), handle: draft.handle.trim(), email: draft.email.trim(), code, id: newId('aff') };
    saveList([...list, a]); void syncCloud(a);
    setDraft(blank()); setAdding(false); setOpen(a.id);
  }
  const update = (a: Affiliate, patch: Partial<Affiliate>) => {
    const next = { ...a, ...patch };
    saveList(list.map((x) => (x.id === a.id ? next : x)));
    if ('status' in patch || 'email' in patch) void syncCloud(next);
  };
  function recordPayout() {
    const a = list.find((x) => x.id === pay.affiliate);
    if (!a || !(pay.amount > 0)) return;
    const p = { id: newId('pay'), affiliate: a.id, date: today(), amount: Math.round(pay.amount * 100) / 100, method: pay.method };
    savePayouts([...payouts, p]);
    // The payout is a business cost: it goes straight into Books, and to the affiliate's dashboard.
    saveLedger([...ledger, { id: `aff-${p.id}`, date: p.date, kind: 'out', category: 'Affiliate commissions', description: `Affiliate payout to ${a.name} (${a.code}) by ${p.method}`, amount: p.amount }]);
    if (supabase) void supabase.rpc('owner_record_affiliate_payout', { pid: p.id, c: a.code, paid: p.date, amt: p.amount, how: p.method });
    setPay({ ...pay, amount: 0 });
  }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(''), 1500); } catch { /* no clipboard */ }
  }

  const kpis = [
    { icon: Handshake, label: t('aff.k.active'), value: `${active}`, sub: t('aff.k.ofAll', { n: list.length }) },
    { icon: CursorClick, label: t('aff.k.clicks'), value: totals.clicks.toLocaleString(), sub: t('affDash.last30') },
    { icon: UserPlus, label: t('aff.signups'), value: totals.signups.toLocaleString(), sub: t('aff.k.allTime') },
    { icon: Users, label: t('affDash.paid'), value: totals.paid.toLocaleString(), sub: totals.signups ? t('aff.k.conv', { pct: Math.round((totals.paid / totals.signups) * 100) }) : t('aff.k.allTime') },
    { icon: CurrencyDollar, label: t('aff.earned'), value: money(totals.earned), sub: t('affDash.estimate') },
    { icon: Wallet, label: t('aff.owed'), value: money(totals.owed), sub: t('aff.k.payday') },
  ];
  const chartRows = rows.filter((r) => r.signups > 0).slice(0, 8).map((r) => ({ code: r.a.code, signups: r.signups, paid: r.paid }));

  return (
    <div className="grid gap-6">
      <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 list-none p-0 m-0">
        {kpis.map(({ icon: I, label, value, sub }) => (
          <li key={label} className="dash-card !gap-1.5 !p-4">
            <span className="flex items-center gap-2 text-sm font-semibold"><span className="w-8 h-8 rounded-lg grid place-items-center bg-[#ede9fe] text-[#6a45f0]"><I weight="bold" size={16} aria-hidden="true" /></span>{label}</span>
            <span className="text-2xl font-bold tabular-nums">{value}</span>
            <span className="dash-sub text-xs">{sub}</span>
          </li>
        ))}
      </ul>
      {problem && <p className="dash-sub m-0">{problem}</p>}

      {applications.length > 0 && (
        <section className="dash-card" aria-labelledby="aff-apps" style={{ ['--dash-accent' as string]: '#fabe37' }}>
          <h2 id="aff-apps" className="font-bold text-lg m-0">{t('aff.apps', { n: applications.length })}</h2>
          <ul className="grid md:grid-cols-2 gap-3 list-none p-0 m-0">
            {applications.map(({ r, app }) => (
              <li key={r.id} className="rounded-xl border border-[#e4e4e7] p-3 grid gap-1.5">
                <span className="flex flex-wrap items-baseline gap-2"><b>{app!.name}</b><span className="text-sm font-semibold text-[#52525b]">{app!.platform} {app!.handle} · {app!.audience}</span></span>
                <span className="text-sm text-[#52525b] line-clamp-2">{r.details.split('About: ')[1] ?? ''}</span>
                <span className="flex gap-2 items-center"><Button size="sm" variant="primary" onClick={() => { setDraft({ ...blank(), name: app!.name, email: app!.email, platform: PLATFORMS.includes(app!.platform) ? app!.platform : 'TikTok', handle: app!.handle }); setAdding(true); }}>{t('aff.approve')}</Button><span className="text-xs text-[#71717a]">{new Date(r.at).toLocaleDateString()}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="dash-card" aria-labelledby="aff-list">
        <div className="dash-card-head">
          <h2 id="aff-list" className="font-bold text-lg m-0">{t('aff.list', { n: list.length })}</h2>
          <Button size="sm" variant={adding ? 'secondary' : 'primary'} onClick={() => setAdding(!adding)}><Plus size={16} aria-hidden="true" />{t('aff.addButton')}</Button>
        </div>
        {adding && (
          <div className="rounded-xl bg-[#fafafa] border border-[#e4e4e7] p-3 grid gap-2">
            <div className="grid sm:grid-cols-3 gap-2 items-end">
              <label className="grid gap-1 text-sm font-bold">{t('beta.name')}<input value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} /></label>
              <label className="grid gap-1 text-sm font-bold">{t('aff.email')}<input type="email" value={draft.email} maxLength={120} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={field} /></label>
              <label className="grid gap-1 text-sm font-bold">{t('affPage.platform')}
                <select value={draft.platform} onChange={(e) => setDraft({ ...draft, platform: e.target.value })} className={field}>{PLATFORMS.map((p) => <option key={p}>{p}</option>)}</select>
              </label>
              <label className="grid gap-1 text-sm font-bold">{t('affPage.handle')}<input value={draft.handle} maxLength={80} onChange={(e) => setDraft({ ...draft, handle: e.target.value })} placeholder="@" className={field} /></label>
              <label className="grid gap-1 text-sm font-bold">{t('aff.code')}<input value={draft.code} maxLength={24} placeholder={cleanCode(draft.handle) || 'MSRIVERA'} onChange={(e) => setDraft({ ...draft, code: e.target.value })} className={field} /></label>
              <Button variant="primary" disabled={!ok} onClick={add}><Plus size={16} aria-hidden="true" />{t('aff.addButton')}</Button>
            </div>
            {taken && <p className="text-sm font-bold m-0" role="alert">{t('aff.taken', { code })}</p>}
            <p className="dash-sub m-0">{t('aff.addNote')}</p>
          </div>
        )}
        {list.length === 0 ? <p className="dash-empty m-0">{t('aff.none')}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[44rem]">
              <thead><tr className="text-[#71717a] text-xs uppercase tracking-wide">
                <th className="py-2 font-bold">{t('aff.who')}</th><th className="py-2 font-bold">{t('aff.code')}</th><th className="py-2 font-bold">{t('aff.statusCol')}</th>
                <th className="py-2 font-bold text-right">{t('affDash.clicksShort')}</th><th className="py-2 font-bold text-right">{t('aff.signups')}</th><th className="py-2 font-bold text-right">{t('aff.paidShort')}</th>
                <th className="py-2 font-bold text-right">{t('aff.earned')}</th><th className="py-2 font-bold text-right">{t('aff.owed')}</th><th className="py-2 font-bold text-center">{t('aff.ready')}</th><th />
              </tr></thead>
              <tbody>
                {rows.map(({ a, signups, paid, clicks: c, earned, owed }) => (
                  <Row key={a.id} a={a} open={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)} stats={{ signups, paid, clicks: c, earned, owed }}>
                    <Detail a={a} link={link(a.code)} copied={copied} copy={copy} update={update} remove={() => { if (window.confirm(t('aff.removeConfirm', { name: a.name }))) saveList(list.filter((x) => x.id !== a.id)); }} paidOut={paidTo(a.id)} payouts={payouts.filter((p) => p.affiliate === a.id)} />
                  </Row>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {unknown.length > 0 && <p className="dash-sub m-0">{t('aff.unknown', { codes: unknown.map((u) => `${u.code} (${u.signups})`).join(', ') })}</p>}
      </section>

      {chartRows.length > 0 && (
        <section className="dash-card" aria-labelledby="aff-chart">
          <h2 id="aff-chart" className="font-bold text-lg m-0">{t('aff.chart')}</h2>
          <ChartContainer label={t('aff.chartLabel', { top: chartRows[0].code })} height={220} config={{ signups: { label: t('aff.signups'), color: '#c4b5fd' }, paid: { label: t('aff.paidShort'), color: '#6a45f0' } }}>
            <BarChart data={chartRows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="code" {...AXIS} /><YAxis {...AXIS} allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="signups" fill="var(--color-signups)" radius={[6, 6, 0, 0]} isAnimationActive={animate} />
              <Bar dataKey="paid" fill="var(--color-paid)" radius={[6, 6, 0, 0]} isAnimationActive={animate} />
            </BarChart>
          </ChartContainer>
        </section>
      )}

      <section className="dash-card" aria-labelledby="aff-pay">
        <h2 id="aff-pay" className="font-bold text-lg m-0">{t('aff.payouts')}</h2>
        <div className="grid sm:grid-cols-[1fr_auto_auto_auto] gap-2 items-end">
          <label className="grid gap-1 text-sm font-bold">{t('aff.who')}
            <select value={pay.affiliate} onChange={(e) => { const r = rows.find((x) => x.a.id === e.target.value); setPay({ ...pay, affiliate: e.target.value, amount: r ? Math.floor(r.owed * 100) / 100 : 0 }); }} className={field}>
              <option value="">{t('aff.pick')}</option>
              {rows.filter((r) => r.a.agreement && r.a.w9).map((r) => <option key={r.a.id} value={r.a.id}>{r.a.name} ({r.a.code}) · {money(r.owed)}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.ledger.amount')}<input type="number" min={0} step={0.01} value={pay.amount || ''} onChange={(e) => setPay({ ...pay, amount: Number(e.target.value) })} className={`${field} w-28`} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('aff.method')}
            <select value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })} className={field}>{['Bank transfer', 'Stripe', 'PayPal', 'Check'].map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <Button variant="primary" disabled={!pay.affiliate || !(pay.amount > 0) || pay.amount < AFFILIATE.minimumPayout} onClick={recordPayout}>{t('aff.record')}</Button>
        </div>
        <p className="dash-sub m-0">{t('aff.payNote', { min: AFFILIATE.minimumPayout })}</p>
        {payouts.length > 0 && (
          <ul className="grid gap-1 list-none p-0 m-0">
            {[...payouts].reverse().map((p) => <li key={p.id} className="flex justify-between text-sm font-semibold"><span>{p.date} · {list.find((a) => a.id === p.affiliate)?.name ?? '?'} · {p.method}</span><span className="tabular-nums">{money(p.amount)}</span></li>)}
          </ul>
        )}
      </section>

      <section className="dash-card" aria-labelledby="aff-terms">
        <h2 id="aff-terms" className="font-bold text-lg m-0">{t('aff.terms')}</h2>
        <p className="text-sm font-semibold m-0">{t('aff.termsLine', { rate: `${AFFILIATE.rate * 100}%`, months: AFFILIATE.months, school: `${AFFILIATE.schoolRate * 100}%`, days: AFFILIATE.windowDays, hold: AFFILIATE.holdDays, min: AFFILIATE.minimumPayout, offer: `${AFFILIATE.followerOffer * 100}%` })}</p>
        <p className="dash-sub m-0">{t('aff.termsNote')}</p>
        <span className="flex flex-wrap gap-3">
          <a href="/affiliates" target="_blank" rel="noreferrer" className="dash-link">{t('aff.publicPage')}<ArrowSquareOut size={14} aria-hidden="true" /></a>
          <a href="/teacher/affiliate?preview=" target="_blank" rel="noreferrer" className="dash-link">{t('aff.previewDash')}<ArrowSquareOut size={14} aria-hidden="true" /></a>
        </span>
      </section>
    </div>
  );
}

function Row({ a, open, onToggle, stats, children }: { a: Affiliate; open: boolean; onToggle: () => void; stats: { signups: number; paid: number; clicks: number; earned: number; owed: number }; children: React.ReactNode }) {
  const ready = a.agreement && a.w9;
  return (
    <>
      <tr className={`border-t border-[#e4e4e7] cursor-pointer hover:bg-[#fafafa] ${open ? 'bg-[#f5f3ff]' : ''}`} onClick={onToggle}>
        <td className="py-2.5"><span className="flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-[#ede9fe] text-[#6a45f0] grid place-items-center font-bold shrink-0">{a.name.trim()[0]?.toUpperCase() ?? '?'}</span><span className="grid"><b>{a.name}</b><span className="text-xs text-[#71717a]">{a.platform} {a.handle}</span></span></span></td>
        <td className="py-2.5 font-bold">{a.code}</td>
        <td className="py-2.5"><span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: STATUS_COLOR[a.status] }}>{t(`aff.status.${a.status}` as StringKey)}</span></td>
        <td className="py-2.5 text-right tabular-nums">{stats.clicks}</td>
        <td className="py-2.5 text-right tabular-nums">{stats.signups}</td>
        <td className="py-2.5 text-right tabular-nums font-bold">{stats.paid}</td>
        <td className="py-2.5 text-right tabular-nums">{money(stats.earned)}</td>
        <td className="py-2.5 text-right tabular-nums font-bold">{money(stats.owed)}</td>
        <td className="py-2.5 text-center" title={t('aff.beforePay')}>{ready ? <CheckCircle weight="fill" size={20} color="#22b04a" aria-label={t('aff.readyYes')} /> : <Circle weight="bold" size={20} color="#a1a1aa" aria-label={t('aff.readyNo')} />}</td>
        <td className="py-2.5 text-right"><button type="button" aria-expanded={open} aria-label={t('aff.details', { name: a.name })} className="w-8 h-8 rounded-full grid place-items-center hover:bg-[#ede9fe]" onClick={(e) => { e.stopPropagation(); onToggle(); }}><CaretDown size={16} className={`motion-safe:transition-transform ${open ? 'rotate-180' : ''}`} /></button></td>
      </tr>
      {open && <tr><td colSpan={10} className="pb-3">{children}</td></tr>}
    </>
  );
}

function Detail({ a, link, copied, copy, update, remove, paidOut, payouts }: { a: Affiliate; link: string; copied: string; copy: (s: string) => void; update: (a: Affiliate, p: Partial<Affiliate>) => void; remove: () => void; paidOut: number; payouts: Payout[] }) {
  return (
    <div className="rounded-xl border border-[#e4e4e7] bg-white p-4 grid md:grid-cols-[1fr_auto] gap-4">
      <div className="grid gap-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => copy(link)}><Copy size={16} aria-hidden="true" />{copied === link ? t('aff.copied') : t('aff.copyLink')}</Button>
          <span className="text-xs font-semibold text-[#71717a] break-all">{link}</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          <label className="grid gap-1 text-sm font-bold">{t('aff.email')}<input type="email" value={a.email} maxLength={120} onChange={(e) => update(a, { email: e.target.value })} className={fieldClasses('sm')} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('aff.statusCol')}
            <select value={a.status} onChange={(e) => update(a, { status: e.target.value as Affiliate['status'] })} aria-label={t('aff.statusFor', { name: a.name })} className={fieldClasses('sm')}>
              {(['applied', 'approved', 'paused', 'ended'] as const).map((x) => <option key={x} value={x}>{t(`aff.status.${x}` as StringKey)}</option>)}
            </select>
          </label>
        </div>
        <p className="dash-sub text-xs m-0">{t('aff.emailNote')}</p>
        <div className="flex flex-wrap gap-4 text-sm font-bold">
          <label className="flex items-center gap-2"><input type="checkbox" checked={a.agreement} onChange={(e) => update(a, { agreement: e.target.checked })} className="w-5 h-5" />{t('aff.agreement')}</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={a.w9} onChange={(e) => update(a, { w9: e.target.checked })} className="w-5 h-5" />{t('aff.w9')}</label>
        </div>
        {a.status === 'approved' && (!a.agreement || !a.w9) && <p className="text-sm font-semibold m-0">{t('aff.beforePay')}</p>}
        <label className="grid gap-1 text-sm font-bold">{t('aff.notes')}<input value={a.notes} maxLength={300} onChange={(e) => update(a, { notes: e.target.value })} className={fieldClasses('sm')} /></label>
      </div>
      <div className="grid gap-2 content-start md:min-w-56">
        <p className="m-0 text-sm"><span className="dash-tag block">{t('aff.joined')}</span><b>{a.joined}</b></p>
        <p className="m-0 text-sm"><span className="dash-tag block">{t('aff.paidOut')}</span><b className="tabular-nums">{money(paidOut)}</b>{payouts.length > 0 && <span className="text-xs text-[#71717a]"> · {t('aff.lastPaid', { date: payouts[payouts.length - 1].date })}</span>}</p>
        <a href={`/teacher/affiliate?preview=${a.code}`} target="_blank" rel="noreferrer" className="dash-link">{t('aff.previewTheirs')}<ArrowSquareOut size={14} aria-hidden="true" /></a>
        <button type="button" onClick={remove} className="dash-link !text-[#b3263e] justify-self-start"><Trash size={14} aria-hidden="true" />{t('aff.remove')}</button>
      </div>
    </div>
  );
}
