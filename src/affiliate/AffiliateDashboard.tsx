import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Copy, CursorClick, CurrencyDollar, Info, Medal, Megaphone, TrendDown, TrendUp, UserPlus, Wallet } from '@phosphor-icons/react';
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts';
import { useAsync } from '../data/hooks';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { buttonClasses, PageHeader, Panel } from '../ui/kit';
import TeacherNav from '../ui/TeacherNav';
import { AXIS, ChartContainer, ChartTooltip, ChartTooltipContent, useChartAnimate } from '../ui/chart';
import { useIsOwner } from '../owner/useIsOwner';
import { AFFILIATE } from './program';
import { estimate, level, loadMyAffiliate, money, sampleStats, series, sumSince, type AffStats } from './stats';

// The affiliate's own dashboard (owner, 2026-11-30; references: an analytics
// dashboard with four number tiles over a chart, and a balance card with a
// level bar). Four things at a glance: what they have earned, what comes
// next, how their link is doing, and the kit to share it. Counts only, never
// a referred teacher's name. Teacher portal look (sticker style, tokens).
const tile = 'bg-surface border-bold border-border rounded-panel p-4 grid gap-2 content-start';
const sticker = { boxShadow: 'var(--shadow-sticker)' };

export default function AffiliateDashboard() {
  const [params] = useSearchParams();
  const owner = useIsOwner();
  const { value: res } = useAsync(loadMyAffiliate);
  const preview = params.get('preview');
  // The owner (or a copy with no cloud) sees a labeled example.
  const example = (owner && preview !== null) || res === 'offline';
  const stats: AffStats | null = example ? sampleStats(preview || undefined) : res && typeof res === 'object' ? res : null;
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav />
      <PageHeader title={t('affDash.title')} actions={stats ? <CopyButton text={linkFor(stats.code)} label={t('affDash.copyLink')} primary /> : undefined} />
      {example && <p className="mb-4 inline-flex items-center gap-2 rounded-pill border-std border-border bg-butter px-3 min-h-9 font-bold text-sm"><Info weight="bold" size={16} aria-hidden="true" />{t('affDash.example')}</p>}
      {stats ? <Dashboard s={stats} /> : res === undefined ? null : res === 'setup' ? (
        <Panel><p className="font-bold m-0">{t('affDash.soon')}</p></Panel>
      ) : (
        <Panel className="grid gap-3 justify-items-start">
          <p className="text-xl font-bold m-0">{t('affDash.notYet')}</p>
          <p className="font-semibold m-0">{t('affDash.notYetText')}</p>
          <Link to="/affiliates" className={buttonClasses('primary')}>{t('affDash.learn')}<ArrowRight weight="bold" size={18} aria-hidden="true" /></Link>
        </Panel>
      )}
    </main>
  );
}

const linkFor = (code: string) => `${window.location.origin}/a/${code}`;

function CopyButton({ text, label, primary = false }: { text: string; label: string; primary?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { void navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }} className={buttonClasses(primary ? 'primary' : 'secondary', '', 'md')}>
      <Copy weight="bold" size={18} aria-hidden="true" />{done ? t('aff.copied') : label}
    </button>
  );
}

function nextPayday(): string {
  const d = new Date();
  const p = new Date(d.getFullYear(), d.getMonth() + (d.getDate() >= 15 ? 1 : 0), 15);
  return p.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
}

function Change({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="text-sm font-bold text-muted">{t('affDash.last30')}</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className="text-sm font-bold inline-flex items-center gap-1" style={{ color: up ? '#1f7a45' : '#b3263e' }}>
      {up ? <TrendUp weight="bold" size={16} aria-hidden="true" /> : <TrendDown weight="bold" size={16} aria-hidden="true" />}
      {up ? '+' : ''}{pct}% <span className="text-muted font-semibold">{t('affDash.vsBefore')}</span>
    </span>
  );
}

function Dashboard({ s }: { s: AffStats }) {
  const animate = useChartAnimate();
  const earned = estimate(s.tiers);
  const paidOut = s.payouts.reduce((n, p) => n + p.amount, 0);
  const balance = Math.max(0, Math.round((earned - paidOut) * 100) / 100);
  const lv = level(s.paid);
  const clicks30 = sumSince(s.clicks, 30), clicksPrev = sumSince(s.clicks, 60) - clicks30;
  const sign30 = sumSince(s.signups, 30), signPrev = sumSince(s.signups, 60) - sign30;
  const rate = clicks30 ? Math.round((sign30 / clicks30) * 1000) / 10 : 0;
  const rows = useMemo(() => series(30, s.clicks, s.signups).map((r) => ({ label: r.label, clicks: r.values[0], signups: r.values[1] })), [s]);
  const caption = t('affDash.caption', { link: linkFor(s.code), code: s.code, offer: `${Math.round(AFFILIATE.followerOffer * 100)}%` });
  const tiles = [
    { icon: CursorClick, color: '#bfdff3', label: t('affDash.clicks'), value: clicks30.toLocaleString(), extra: <Change now={clicks30} before={clicksPrev} /> },
    { icon: UserPlus, color: '#ddd6ff', label: t('affDash.signups'), value: sign30.toLocaleString(), extra: <Change now={sign30} before={signPrev} /> },
    { icon: CalendarCheck, color: '#c8f0dc', label: t('affDash.paid'), value: s.paid.toLocaleString(), extra: <span className="text-sm font-bold text-muted">{t('affDash.ofTotal', { n: s.total })}</span> },
    { icon: CurrencyDollar, color: '#ffd3e6', label: t('affDash.earned'), value: money(earned), extra: <span className="text-sm font-bold text-muted">{t('affDash.estimate')}</span> },
  ];
  return (
    <div className="grid gap-5">
      {s.status !== 'approved' && <Panel><p className="font-bold m-0">{t(s.status === 'paused' ? 'affDash.paused' : 'affDash.ended')}</p></Panel>}
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-5">
        {/* The balance: the one number they came for, big. */}
        <section aria-labelledby="ad-bal" className="rounded-panel border-bold border-border p-6 grid gap-3 content-start text-white" style={{ ...sticker, background: 'linear-gradient(135deg, #6a45f0 0%, #8f6bff 55%, #4ba3e8 100%)' }}>
          <p id="ad-bal" className="font-bold text-lg m-0 inline-flex items-center gap-2"><Wallet weight="fill" size={22} aria-hidden="true" />{t('affDash.balance')}</p>
          <p className="font-score text-5xl sm:text-6xl leading-none m-0 tabular-nums">{money(balance)}</p>
          <p className="font-semibold m-0">{balance >= AFFILIATE.minimumPayout ? t('affDash.payday', { date: nextPayday() }) : t('affDash.toMin', { left: money(AFFILIATE.minimumPayout - balance), min: AFFILIATE.minimumPayout })}</p>
          <p className="text-sm font-semibold m-0 opacity-90">{t('affDash.balanceNote', { hold: AFFILIATE.holdDays, paid: money(paidOut) })}</p>
        </section>
        {/* Milestones: a goal that visibly builds. */}
        <section aria-labelledby="ad-level" className={`${tile} !p-6`} style={sticker}>
          <p id="ad-level" className="font-bold text-lg m-0 inline-flex items-center gap-2"><Medal weight="fill" size={22} color="#fabe37" aria-hidden="true" />{t('affDash.level')}</p>
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-score text-4xl leading-none">{lv.now.name}</span>
            {lv.next && <span className="font-bold text-muted">{t('affDash.next', { name: lv.next.name, n: lv.next.at - s.paid })}</span>}
          </div>
          <div className="h-5 rounded-pill border-std border-border bg-surface-2 overflow-hidden" role="progressbar" aria-valuenow={lv.pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('affDash.level')}>
            <div className="h-full rounded-pill" style={{ width: `${lv.pct}%`, background: 'linear-gradient(90deg, #bfdff3, #ddd6ff, #ffd3e6, #f055a5)' }} />
          </div>
          <p className="text-sm font-semibold text-muted m-0">{t('affDash.levelNote')}</p>
        </section>
      </div>

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        {tiles.map(({ icon: I, color, label, value, extra }) => (
          <li key={label} className={tile} style={sticker}>
            <span className="flex items-center justify-between gap-2"><span className="font-bold">{label}</span><span className="w-10 h-10 rounded-input border-std border-border grid place-items-center shrink-0" style={{ background: color }}><I weight="bold" size={20} aria-hidden="true" /></span></span>
            <span className="font-score text-3xl sm:text-4xl leading-none tabular-nums">{value}</span>
            {extra}
          </li>
        ))}
      </ul>

      <Panel className="grid gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-bold text-xl m-0">{t('affDash.chart')}</h2>
          <span className="font-bold text-sm text-muted">{t('affDash.rate', { rate })}</span>
        </div>
        <ChartContainer label={t('affDash.chartLabel', { clicks: clicks30, signups: sign30 })} height={240} config={{ clicks: { label: t('affDash.clicksShort'), color: '#6a45f0' }, signups: { label: t('affDash.signupsShort'), color: '#f055a5' } }}>
          <ComposedChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(29,26,51,0.08)" />
            <XAxis dataKey="label" {...AXIS} interval={4} />
            <YAxis yAxisId="c" {...AXIS} allowDecimals={false} />
            <YAxis yAxisId="s" orientation="right" {...AXIS} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar yAxisId="s" dataKey="signups" fill="var(--color-signups)" stroke="var(--border)" strokeWidth={1.5} radius={[5, 5, 0, 0]} isAnimationActive={animate} />
            <Line yAxisId="c" type="monotone" dataKey="clicks" stroke="var(--color-clicks)" strokeWidth={3} dot={false} isAnimationActive={animate} />
          </ComposedChart>
        </ChartContainer>
        <p className="text-sm font-semibold text-muted m-0 flex flex-wrap gap-4"><span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded-full bg-[#6a45f0]" />{t('affDash.clicksShort')}</span><span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm border border-border bg-[#f055a5]" />{t('affDash.signupsShort')}</span></p>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        {/* The share kit: everything needed to post today. */}
        <Panel className="grid gap-3">
          <h2 className="font-bold text-xl m-0 inline-flex items-center gap-2"><Megaphone weight="fill" size={22} aria-hidden="true" />{t('affDash.kit')}</h2>
          <div className="grid gap-1"><span className="text-sm font-bold text-muted">{t('affDash.yourLink')}</span><span className="font-bold break-all">{linkFor(s.code)}</span></div>
          <div className="grid gap-1"><span className="text-sm font-bold text-muted">{t('affDash.yourCode')}</span><span className="font-score text-3xl leading-none">{s.code}</span></div>
          <div className="flex flex-wrap gap-2"><CopyButton text={linkFor(s.code)} label={t('affDash.copyLink')} /><CopyButton text={s.code} label={t('affDash.copyCode')} /><CopyButton text={caption} label={t('affDash.copyCaption')} /></div>
          <p className="rounded-input border-std border-border bg-butter p-3 text-sm font-bold m-0">{t('affDash.disclose')}</p>
          <Link to="/affiliates" className="font-bold underline underline-offset-4 justify-self-start">{t('affDash.rules')}</Link>
        </Panel>
        <Panel className="grid gap-3">
          <h2 className="font-bold text-xl m-0">{t('affDash.payouts')}</h2>
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={t('affDash.plans')}>
            {(['plus', 'pro', 'homeschool', 'free'] as const).map((k) => <li key={k} className="rounded-pill border-std border-border px-3 min-h-9 inline-flex items-center gap-1.5 text-sm font-bold bg-surface-2">{t(`affDash.tier.${k}` as StringKey)}<span className="tabular-nums">{s.tiers?.[k] ?? 0}</span></li>)}
          </ul>
          {s.payouts.length === 0 ? <p className="font-semibold text-muted m-0">{t('affDash.noPayouts', { date: nextPayday() })}</p> : (
            <table className="w-full text-left text-sm">
              <thead><tr className="text-muted"><th className="py-1 font-bold">{t('affDash.date')}</th><th className="py-1 font-bold">{t('aff.method')}</th><th className="py-1 font-bold text-right">{t('owner.ledger.amount')}</th></tr></thead>
              <tbody>{s.payouts.map((p) => <tr key={p.id} className="border-t border-border-soft"><td className="py-2 font-semibold">{new Date(`${p.date}T12:00`).toLocaleDateString()}</td><td className="py-2 font-semibold">{p.method}</td><td className="py-2 font-bold text-right tabular-nums">{money(p.amount)}</td></tr>)}</tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  );
}
