import { supabase } from '../data/supabase';
import { PRICES_USD_PER_YEAR } from '../config';
import { AFFILIATE } from './program';

// The affiliate dashboard's numbers (0020_affiliate_dashboard.sql): counts
// only, never a referred teacher's name or email.
export interface DayCount { day: string; n: number }
export interface AffPayout { id: string; date: string; amount: number; method: string }
export interface AffStats {
  code: string; status: 'approved' | 'paused' | 'ended';
  clicks: DayCount[]; signups: DayCount[]; total: number; paid: number;
  tiers: Record<string, number> | null; payouts: AffPayout[];
}

// Yearly value of each paid plan a referred teacher is on, times the rate
// (an estimate until Stripe sends real payments).
export function estimate(tiers: Record<string, number> | null): number {
  if (!tiers) return 0;
  const year = (k: 'plus' | 'pro' | 'homeschool') => (tiers[k] ?? 0) * PRICES_USD_PER_YEAR[k];
  return Math.round((year('plus') + year('pro') + year('homeschool')) * AFFILIATE.rate * 100) / 100;
}

export const money = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const iso = (d: Date) => d.toLocaleDateString('en-CA');

// The last `days` days, oldest first, with zeros filled in.
export function series(days: number, ...lists: DayCount[][]): { day: string; label: string; values: number[] }[] {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const day = iso(d);
    out.push({ day, label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), values: lists.map((l) => l.filter((x) => x.day === day).reduce((s, x) => s + x.n, 0)) });
  }
  return out;
}
export const sumSince = (list: DayCount[], days: number) => {
  const from = new Date(); from.setDate(from.getDate() - days + 1);
  const f = iso(from);
  return list.filter((x) => x.day >= f).reduce((s, x) => s + x.n, 0);
};

// Milestones (badges only: the commission is the same at every level).
export const LEVELS = [
  { name: 'Starter', at: 0 }, { name: 'Rising', at: 5 }, { name: 'Star', at: 15 }, { name: 'Champion', at: 30 },
] as const;
export function level(paid: number) {
  const i = LEVELS.reduce((k, l, j) => (paid >= l.at ? j : k), 0);
  const next = LEVELS[i + 1];
  return { now: LEVELS[i], next, pct: next ? Math.min(100, Math.round(((paid - LEVELS[i].at) / (next.at - LEVELS[i].at)) * 100)) : 100 };
}

// The signed-in affiliate's numbers. 'none' = no code on this account,
// 'setup' = 0020 not run yet, 'offline' = no cloud (local preview).
export async function loadMyAffiliate(): Promise<AffStats | 'none' | 'setup' | 'offline'> {
  if (!supabase) return 'offline';
  if (!(await supabase.auth.getSession()).data.session) return 'none';
  const { data, error } = await supabase.rpc('my_affiliate');
  if (error) return 'setup';
  if (!data) return 'none';
  const d = data as AffStats;
  return { ...d, payouts: (d.payouts ?? []).map((p) => ({ ...p, amount: Number(p.amount) })) };
}

// Is this account an affiliate? Asked once per page load (the menu item).
let mine: Promise<boolean> | null = null;
export function isAffiliate(): Promise<boolean> {
  mine ??= loadMyAffiliate().then((r) => typeof r === 'object');
  return mine;
}

export async function countClick(code: string) {
  if (!supabase) return;
  try { await supabase.rpc('count_ref_click', { c: code }); } catch { /* counting never blocks the visit */ }
}

// A clearly labeled example for previews (the owner, the public page, a
// local copy with no cloud). Same shape every load so screenshots match.
export function sampleStats(code = 'MSRIVERA'): AffStats {
  const clicks: DayCount[] = [], signups: DayCount[] = [];
  for (let i = 0; i < 60; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const wave = Math.round(14 + 9 * Math.sin(i / 4) + (i % 7 === 2 ? 18 : 0));
    clicks.push({ day: iso(d), n: Math.max(2, wave) });
    if (i % 3 === 0 || i % 7 === 2) signups.push({ day: iso(d), n: 1 + (i % 7 === 2 ? 1 : 0) });
  }
  return {
    code, status: 'approved', clicks, signups, total: 34, paid: 9, tiers: { free: 25, plus: 6, pro: 2, homeschool: 1 },
    payouts: [{ id: 'ex-2', date: iso(new Date(Date.now() - 15 * 864e5)), amount: 61.2, method: 'Bank transfer' }, { id: 'ex-1', date: iso(new Date(Date.now() - 46 * 864e5)), amount: 38.5, method: 'Bank transfer' }],
  };
}
