import DashEmpty from './DashEmpty';
import { CloudSlash, HourglassMedium, Ticket } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { Eye, X } from '@phosphor-icons/react';
import { PRICES_USD_PER_YEAR, TIERS, type Tier } from '../config';
import { previewTier, setPreviewTier } from '../data';
import { supabase } from '../data/supabase';
import { t } from '../i18n';
import { Button, fieldClasses } from '../ui/kit';

// Developer dashboard cards (teacher, 2026-10-25: "subscriptions, growth
// chart, bookkeeping table and PDF, plan preview").

export interface OwnerStats {
  tiers: Partial<Record<Tier | 'school', number>>;
  teachers: number; classes: number; students: number; sets: number; answers: number; codes: number;
  signups: { week: string; n: number }[];
  answersByWeek: { week: string; n: number }[];
}

// One account as a line item (0021_owner_accounts.sql).
export interface OwnerAccount {
  id: string; email: string | null; name: string; username: string | null; tier: Tier | 'school';
  planUntil: string | null; planNote: string | null; trialStarted: string | null; referredBy: string | null;
  joined: string; owner: boolean; test: boolean; classes: number; sets: number;
}

// Real counts from the cloud (0010_owner_dashboard.sql), owner account only.
// Test accounts (0021) come out of the plan counts, so the income forecast and
// every income number never count them (owner, 2026-11-30: "should never be
// considered in the income forecast").
export function useOwnerStats(): { stats: OwnerStats | null; problem: string; accounts: OwnerAccount[] | null } {
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [accounts, setAccounts] = useState<OwnerAccount[] | null>(null);
  const [problem, setProblem] = useState('');
  useEffect(() => {
    if (!supabase) { setProblem(t('owner.statsNoCloud')); return; }
    void (async () => {
      if (!(await supabase.auth.getSession()).data.session) { setProblem(t('owner.statsSignIn')); return; }
      const [{ data: d, error }, acc] = await Promise.all([supabase.rpc('owner_stats'), supabase.rpc('owner_accounts')]);
      const list = acc.error ? null : ((acc.data ?? []) as OwnerAccount[]);
      setAccounts(list);
      if (error) { setProblem(t('owner.statsSetup')); return; }
      const st = d as OwnerStats;
      if (list) {
        const tiers = { ...st.tiers };
        for (const a of list.filter((x) => x.test)) tiers[a.tier] = Math.max(0, (tiers[a.tier] ?? 0) - 1);
        setStats({ ...st, tiers });
      } else setStats(st);
    })();
  }, []);
  return { stats, problem, accounts };
}

const money = (n: number) => `$${Math.round(n).toLocaleString()}`;
const PAID: Exclude<Tier, 'free'>[] = ['homeschool', 'plus', 'pro'];

export function SubsCard({ stats, problem, accounts }: { stats: OwnerStats | null; problem: string; accounts?: OwnerAccount[] | null }) {
  if (!stats) return <DashEmpty text={problem || t('owner.loading')} icon={problem ? CloudSlash : HourglassMedium} />;
  const yearly = PAID.reduce((n, k) => n + (stats.tiers[k] ?? 0) * PRICES_USD_PER_YEAR[k], 0);
  const tiles: [string, number | string][] = [
    [t('owner.plan.free'), stats.tiers.free ?? 0], [t('owner.plan.homeschool'), stats.tiers.homeschool ?? 0],
    [t('owner.plan.plus'), stats.tiers.plus ?? 0], [t('owner.plan.pro'), stats.tiers.pro ?? 0],
    [t('owner.yearlyValue'), money(yearly)], [t('owner.monthlyValue'), money(yearly / 12)],
  ];
  const more: [string, number][] = [[t('owner.teacherCount'), stats.teachers], [t('owner.classes'), stats.classes], [t('owner.students'), stats.students], [t('owner.sets'), stats.sets], [t('owner.answers'), stats.answers], [t('owner.codes'), stats.codes]];
  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {tiles.map(([l, v]) => <Tile key={l} label={l} value={v} />)}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {more.map(([l, v]) => <Tile key={l} label={l} value={v} small />)}
      </div>
      <p className="text-xs font-bold text-muted">{t('owner.subsNote')}</p>
      <AccountsTable accounts={accounts ?? null} />
    </div>
  );
}

// Every account as a line item (owner, 2026-11-30).
const dateOf = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '–');
function sourceOf(a: OwnerAccount): string {
  if (a.test) return a.owner ? 'Your owner account' : 'Test account, payment waived';
  if (a.tier === 'free') return 'Free plan';
  if (a.planNote) return `Access code or gift: ${a.planNote}`;
  if (a.trialStarted && a.planUntil && new Date(a.planUntil) > new Date()) return '7-day Plus trial';
  return 'Paid (Stripe)';
}
function AccountsTable({ accounts }: { accounts: OwnerAccount[] | null }) {
  if (!accounts) return <p className="text-sm font-semibold text-muted mt-4">Run supabase/migrations/0021_owner_accounts.sql to see every account as a line item.</p>;
  const tests = accounts.filter((a) => a.test);
  return (
    <section aria-labelledby="subs-accounts" className="grid gap-3 mt-6">
      <h2 id="subs-accounts" className="font-bold text-lg m-0">Every account ({accounts.length})</h2>
      {tests.length > 0 && (
        <p className="m-0 rounded-[10px] bg-[#fff1b8] px-3 py-2 text-sm font-semibold">
          {tests.length === 1 ? '1 account is' : `${tests.length} accounts are`} test-only: completely free, washed of payment, and never counted in the income forecast or any income number.
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[56rem]">
          <thead><tr className="text-xs uppercase tracking-wide text-[#71717a]">
            {['Account', 'Plan', 'How they have it', 'List price a year', 'Paid so far', 'Plan ends', 'Joined', 'Classes', 'Sets', 'Affiliate code', 'In forecast'].map((h) => <th key={h} className="py-2 pr-3 font-bold">{h}</th>)}
          </tr></thead>
          <tbody>
            {accounts.map((a) => {
              const paidTier = a.tier !== 'free' && a.tier !== 'school';
              const counts = paidTier && !a.test && sourceOf(a) === 'Paid (Stripe)';
              return (
                <tr key={a.id} className={`border-t border-[#e4e4e7] align-top ${a.test ? 'bg-[#fffbea]' : ''}`}>
                  <td className="py-2 pr-3"><b className="block">{a.name || a.username || '–'}</b><span className="text-xs text-[#71717a] break-all">{a.email ?? ''}</span>{a.test && <span className="block mt-1 text-xs font-bold rounded-full bg-[#ffd3e6] px-2 py-0.5 w-fit">Test only, free</span>}</td>
                  <td className="py-2 pr-3 font-bold">{t(`owner.plan.${a.tier === 'school' ? 'pro' : a.tier}` as 'owner.plan.free')}</td>
                  <td className="py-2 pr-3">{sourceOf(a)}</td>
                  <td className="py-2 pr-3 tabular-nums">{paidTier && !a.test ? money(PRICES_USD_PER_YEAR[a.tier as Exclude<Tier, 'free'>]) : '$0'}</td>
                  <td className="py-2 pr-3 tabular-nums">$0</td>
                  <td className="py-2 pr-3">{a.test ? 'Never' : dateOf(a.planUntil)}</td>
                  <td className="py-2 pr-3">{dateOf(a.joined)}</td>
                  <td className="py-2 pr-3 tabular-nums">{a.classes}</td>
                  <td className="py-2 pr-3 tabular-nums">{a.sets}</td>
                  <td className="py-2 pr-3">{a.referredBy ?? '–'}</td>
                  <td className="py-2 pr-3 font-bold">{counts ? 'Yes' : 'No'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs font-semibold text-[#71717a] m-0">Paid so far fills in from Stripe once checkout is live. Until then nothing is charged, so every amount is $0.</p>
    </section>
  );
}

function Tile({ label, value, small = false }: { label: string; value: number | string; small?: boolean }) {
  return <div className="rounded-input border-std border-border-soft p-2"><p className="text-xs font-bold uppercase text-muted">{label}</p><p className={`font-display tabular-nums ${small ? 'text-xl' : 'text-2xl'}`}>{typeof value === 'number' ? value.toLocaleString() : value}</p></div>;
}

// Two weekly bar charts: new teachers and answers, last 26 weeks.
// See Gamify as a teacher on another plan, in this tab only.
export function PlanPreviewCard() {
  const [now, setNow] = useState(previewTier());
  const pick = (tier: Tier | null) => { setPreviewTier(tier); setNow(tier); };
  return (
    <div className="grid gap-2">
      <p className="font-semibold">{t('owner.previewHint')}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('owner.preview')}>
        {(Object.keys(TIERS) as Tier[]).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={now === k} onClick={() => pick(k)}
            className={`min-h-11 px-4 rounded-pill border-std font-bold ${now === k ? 'bg-accent border-border' : 'bg-surface border-border-soft'}`}>{t(`owner.plan.${k}` as 'owner.plan.free')}</button>
        ))}
        {now && <Button onClick={() => pick(null)}><X weight="bold" size={18} />{t('owner.previewStop')}</Button>}
      </div>
    </div>
  );
}

// A strip at the top of every page while a plan preview is on.
export function PreviewBanner() {
  const [now, setNow] = useState(previewTier());
  useEffect(() => { const f = () => setNow(previewTier()); window.addEventListener('gamify-tier', f); return () => window.removeEventListener('gamify-tier', f); }, []);
  if (!now) return null;
  return (
    <div className="no-print sticky top-0 z-[70] flex flex-wrap items-center justify-center gap-3 bg-accent border-b-[2.5px] border-border px-4 py-1.5 font-bold text-sm" role="status">
      <Eye weight="bold" size={18} aria-hidden="true" />{t('owner.previewing', { plan: t(`owner.plan.${now}` as 'owner.plan.free') })}
      <button type="button" onClick={() => setPreviewTier(null)} className="min-h-9 px-3 rounded-pill border-std border-border bg-surface font-bold">{t('owner.previewStop')}</button>
    </div>
  );
}

// Access codes and beta plans (0011_access_codes.sql): make a code like the
// Vermont Literacy Network one, and give any teacher a plan by username.
interface AccessCodeRow { code: string; tier: string; months: number; max_uses: number; uses: number; beta: boolean; note: string | null }
interface GrantRow { username: string | null; tier: string; plan_until: string | null; plan_note: string | null }
export function AccessCard() {
  const [codes, setCodes] = useState<AccessCodeRow[]>([]);
  const [grants, setGrants] = useState<GrantRow[]>([]);
  const [problem, setProblem] = useState('');
  const [msg, setMsg] = useState('');
  const [code, setCode] = useState({ code: 'VLNPLUS', tier: 'plus', months: 3, max_uses: 200, beta: true, note: 'Vermont Literacy Network list' });
  const [grant, setGrant] = useState({ username: '', tier: 'plus', months: 0, note: 'beta' });
  async function load() {
    if (!supabase) { setProblem(t('owner.statsNoCloud')); return; }
    if (!(await supabase.auth.getSession()).data.session) { setProblem(t('owner.statsSignIn')); return; }
    const a = await supabase.from('access_codes').select('*').order('created_at', { ascending: false });
    const b = await supabase.rpc('owner_grants');
    if (a.error || b.error) { setProblem(t('owner.access.setup')); return; }
    setProblem(''); setCodes(a.data as AccessCodeRow[]); setGrants(b.data as GrantRow[]);
  }
  useEffect(() => { void load(); }, []);
  async function makeCode() {
    const { error } = await supabase!.from('access_codes').upsert({ ...code, code: code.code.toUpperCase() });
    setMsg(error ? t('owner.access.codeBad') : t('owner.access.codeMade', { code: code.code.toUpperCase() }));
    void load();
  }
  async function give() {
    const { data: r, error } = await supabase!.rpc('owner_grant', { u: grant.username, t: grant.tier, months: grant.months, note: grant.note || 'beta' });
    setMsg(error ? t('owner.access.codeBad') : (r as { found: boolean }).found ? t('owner.access.given', { name: grant.username }) : t('owner.access.noUser', { name: grant.username }));
    void load();
  }
  const field = fieldClasses('md');
  const plans = ['plus', 'pro', 'homeschool'] as const;
  if (problem) return <DashEmpty text={problem} icon={Ticket} />;
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <p className="font-bold">{t('owner.access.makeTitle')}</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-bold">{t('code.label')}<input value={code.code} maxLength={20} onChange={(e) => setCode({ ...code, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} className={`${field} w-36 tracking-wider`} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.plan')}<select value={code.tier} onChange={(e) => setCode({ ...code, tier: e.target.value })} className={field}>{plans.map((p) => <option key={p} value={p}>{t(`owner.plan.${p}`)}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.months')}<input type="number" min={1} max={24} value={code.months} onChange={(e) => setCode({ ...code, months: Number(e.target.value) })} className={`${field} w-20`} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.uses')}<input type="number" min={1} max={100000} value={code.max_uses} onChange={(e) => setCode({ ...code, max_uses: Number(e.target.value) })} className={`${field} w-24`} /></label>
          <label className="inline-flex items-center gap-2 text-sm font-bold min-h-11"><input type="checkbox" className="w-5 h-5" checked={code.beta} onChange={(e) => setCode({ ...code, beta: e.target.checked })} />{t('owner.access.beta')}</label>
          <Button variant="primary" disabled={code.code.length < 4} onClick={() => void makeCode()}>{t('owner.access.make')}</Button>
        </div>
        {codes.length > 0 && (
          <ul className="grid gap-1 list-none p-0 m-0">{codes.map((c) => <li key={c.code} className="text-sm font-semibold rounded-input bg-surface-2 p-2"><span className="font-bold tracking-wider">{c.code}</span> · {t(`owner.plan.${c.tier}` as 'owner.plan.plus')} · {t('owner.access.row', { months: c.months, uses: c.uses, max: c.max_uses })}{c.beta ? ` · ${t('owner.access.beta')}` : ''}</li>)}</ul>
        )}
      </div>
      <div className="grid gap-2">
        <p className="font-bold">{t('owner.access.giveTitle')}</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.username')}<input value={grant.username} onChange={(e) => setGrant({ ...grant, username: e.target.value.toLowerCase() })} className={`${field} w-44`} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.plan')}<select value={grant.tier} onChange={(e) => setGrant({ ...grant, tier: e.target.value })} className={field}>{[...plans, 'free' as const].map((p) => <option key={p} value={p}>{t(`owner.plan.${p}`)}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-bold">{t('owner.access.monthsOrForever')}<input type="number" min={0} max={60} value={grant.months} onChange={(e) => setGrant({ ...grant, months: Number(e.target.value) })} className={`${field} w-24`} /></label>
          <Button variant="primary" disabled={!grant.username.trim()} onClick={() => void give()}>{t('owner.access.give')}</Button>
        </div>
        {grants.length > 0 && (
          <ul className="grid gap-1 list-none p-0 m-0">{grants.map((g, i) => <li key={`${g.username}-${i}`} className="text-sm font-semibold rounded-input bg-surface-2 p-2"><span className="font-bold">{g.username ?? '?'}</span> · {t(`owner.plan.${g.tier}` as 'owner.plan.plus')} · {g.plan_until ? t('owner.access.until', { date: new Date(g.plan_until).toLocaleDateString() }) : t('owner.access.forever')} · {g.plan_note}</li>)}</ul>
        )}
      </div>
      {msg && <p className="font-bold" role="status">{msg}</p>}
      <p className="text-xs font-bold text-muted">{t('owner.access.note')}</p>
    </div>
  );
}
