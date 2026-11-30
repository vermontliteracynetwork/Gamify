// The owner's path to subscription ready (owner, 2026-11-30: "make my path on
// developer portal more visual and simple for the views for the tasks i need
// to complete"). One road of seven stops, in the order they unlock each
// other; every task points at an item already on her lists (Waiting on you,
// the release line, the checklists), so a tick in one place ticks it here,
// and every task opens the screen where it is done. The Chief of Staff keeps
// this current with waiting.ts and release.ts.
import type { Icon } from '@phosphor-icons/react';
import { Buildings, Scales, Database, CreditCard, UsersThree, CheckSquare, RocketLaunch } from '@phosphor-icons/react';

// Where a task's tick lives: a Waiting on you item, a release line item, or a
// whole checklist (done when every box in it is ticked).
export type PathSource = { waiting: string } | { release: string } | { list: string };
export interface PathTask { id: string; label: string; to: string; source: PathSource }
export interface PathStop { id: string; title: string; why: string; icon: Icon; color: string; tasks: PathTask[] }

const GH = 'https://github.com/vermontliteracynetwork/Gamify/blob/main/supabase/migrations/';

export const PATH: PathStop[] = [
  { id: 'business', title: 'Business', why: 'The company that sells Gamify, its name and its cover.', icon: Buildings, color: '#bfdff3', tasks: [
    { id: 'llc', label: 'Form the Gamify LLC', to: 'https://sos.vermont.gov/corporations/', source: { waiting: 'gamify-llc' } },
    { id: 'domain', label: 'Trademark search, then buy the domain', to: 'https://tmsearch.uspto.gov/', source: { waiting: 'domain' } },
    { id: 'insurance', label: 'Liability and cyber insurance', to: '/owner?s=ceo', source: { waiting: 'insurance' } },
  ] },
  { id: 'legal', title: 'Legal', why: 'Schools sign only what an attorney has read.', icon: Scales, color: '#ffd3e6', tasks: [
    { id: 'attorney', label: 'Attorney reads Terms, Privacy, agreements', to: '/terms', source: { waiting: 'attorney' } },
    { id: 'photo', label: 'Beta photo release form', to: '/owner?s=drafts', source: { waiting: 'beta-photo-release' } },
    { id: 'font', label: 'Grow Year font license for the web', to: '/credits', source: { release: 'grow-year' } },
  ] },
  { id: 'cloud', title: 'Cloud', why: 'Accounts, trials and your private portal.', icon: Database, color: '#ddd6ff', tasks: [
    { id: 'trial', label: 'Run 0017: the 7-day Plus trial', to: `${GH}0017_plus_trial.sql`, source: { waiting: 'supabase-0017' } },
    { id: 'cleanup', label: 'Run 0018: nightly Free cleanup', to: `${GH}0018_free_history_cleanup.sql`, source: { waiting: 'free-cleanup' } },
    { id: 'others', label: 'Run 0013, 0014, 0015 and 0019', to: GH, source: { waiting: 'supabase-0013-0019' } },
    { id: 'two-step', label: 'Two-step sign-in for this portal', to: `${GH}0012_owner_two_step_and_replies.sql`, source: { waiting: 'owner-two-step' } },
    { id: 'owner-email', label: 'Your email in Vercel (portal is yours only)', to: 'https://vercel.com/dashboard', source: { waiting: 'owner-email' } },
  ] },
  { id: 'payments', title: 'Payments', why: 'The day this is done, teachers can pay.', icon: CreditCard, color: '#c8f0dc', tasks: [
    { id: 'stripe', label: 'Open the Stripe account', to: '/owner?s=stripe', source: { waiting: 'stripe' } },
    { id: 'prices', label: 'Confirm the final prices', to: '/pricing', source: { waiting: 'sale-adds-up' } },
    { id: 'renewals', label: 'Renewing plans: 1, 3, 6 and 12 months', to: '/owner?s=stripe', source: { waiting: 'billing-intervals' } },
    { id: 'tester', label: 'Make the Pro test account', to: '/owner?s=access', source: { waiting: 'tester-account' } },
  ] },
  { id: 'beta', title: 'Beta', why: 'Real classrooms play before anyone pays.', icon: UsersThree, color: '#fff1b8', tasks: [
    { id: 'bar', label: 'Set the ready-to-launch bar', to: '/owner?s=beta', source: { waiting: 'beta-bar' } },
    { id: 'code', label: 'Make the beta code', to: '/owner?s=access', source: { waiting: 'beta-code' } },
    { id: 'invites', label: 'Send the beta invites', to: '/owner?s=beta', source: { waiting: 'beta-invites' } },
    { id: 'pilots', label: '2 to 4 beta classrooms playing', to: '/owner?s=beta', source: { waiting: 'pilots' } },
  ] },
  { id: 'checks', title: 'Final checks', why: 'You play and approve every game.', icon: CheckSquare, color: '#ffe0c7', tasks: [
    { id: 'final', label: 'Play every game on iPad and laptop', to: '/owner?s=checklists', source: { list: 'final' } },
    { id: 'classic', label: 'Approve each Classic theme', to: '/owner?s=checklists', source: { list: 'classic' } },
    { id: 'help', label: 'Help pages up to date', to: '/owner?s=checklists', source: { list: 'help' } },
  ] },
  { id: 'live', title: 'Go live', why: 'Subscriptions open.', icon: RocketLaunch, color: '#f9c6e0', tasks: [
    { id: 'domain-live', label: 'Production domain live', to: 'https://vercel.com/dashboard', source: { release: 'domain-live' } },
    { id: 'approve', label: 'Approve the release', to: '/owner?s=release', source: { release: 'approve' } },
  ] },
];
