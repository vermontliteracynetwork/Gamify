// The Development path (owner, 2026-11-30: "My path to subscriptions should be
// the same thing as the road to release ... just called development path"):
// every item between Gamify and launch, hers and Claudia's, on one road.
// Earlier (owner, 2026-11-30: "make my path on
// developer portal more visual and simple for the views for the tasks i need
// to complete"). One road of seven stops, in the order they unlock each
// other; every task points at an item already on her lists (Waiting on you,
// the release line, the checklists), so a tick in one place ticks it here,
// and every task opens the screen where it is done. The Chief of Staff keeps
// this current with waiting.ts and release.ts.
import type { Icon } from '@phosphor-icons/react';
import { repoFile, repoFolder } from './repo';
import { Buildings, Scales, Database, CreditCard, UsersThree, CheckSquare, RocketLaunch } from '@phosphor-icons/react';

// Where a task's tick lives: a Waiting on you item, a release line item, or a
// whole checklist (done when every box in it is ticked).
export type PathSource = { waiting: string } | { release: string } | { list: string };
// by: 'claudia' = Claudia builds it (shown with a tag; she can still tick it).
export interface PathTask { id: string; label: string; to: string; source: PathSource; by?: 'claudia' }
export interface PathStop { id: string; title: string; why: string; icon: Icon; color: string; tasks: PathTask[] }

const GH = (file: string) => repoFile(`supabase/migrations/${file}`);

export const PATH: PathStop[] = [
  { id: 'business', title: 'Business', why: 'The company that sells Gamify, its name and its cover.', icon: Buildings, color: '#bfdff3', tasks: [
    // Her order (owner, 2026-12-06: "trademark search, domain, emails, then llc").
    { id: 'trademark', label: 'Trademark search', to: 'https://tmsearch.uspto.gov/', source: { waiting: 'domain' } },
    // Where to buy is still her choice (Cloudflare, Porkbun or Vercel were advice, 2026-11-30): open her To do item, not a shop.
    { id: 'domain', label: 'Buy the domain (where: your choice)', to: '/owner?s=todo', source: { waiting: 'domain' } },
    { id: 'google-workspace', label: 'Buy your email at Google Workspace', to: 'https://workspace.google.com/', source: { waiting: 'google-workspace' } },
    { id: 'llc', label: 'Form the Gamify LLC', to: 'https://sos.vermont.gov/corporations/', source: { waiting: 'gamify-llc' } },
    { id: 'insurance', label: 'Liability and cyber insurance', to: '/owner?s=ceo', source: { waiting: 'insurance' } },
  ] },
  { id: 'legal', title: 'Legal', why: 'Schools sign only what an attorney has read.', icon: Scales, color: '#ffd3e6', tasks: [
    { id: 'attorney', label: 'Attorney reads Terms, Privacy, agreements', to: '/terms', source: { waiting: 'attorney' } },
    { id: 'photo', label: 'Beta photo release form', to: '/owner?s=drafts', source: { waiting: 'beta-photo-release' } },
    { id: 'font', label: 'Grow Year font license for the web', to: '/credits', source: { release: 'grow-year' } },
    { id: 'privacy', label: 'Privacy and Terms drafts', to: '/privacy', source: { release: 'privacy' }, by: 'claudia' },
  ] },
  { id: 'cloud', title: 'Cloud', why: 'Accounts, trials and your private portal.', icon: Database, color: '#ddd6ff', tasks: [
    { id: 'affiliates', label: 'Run 0020: affiliate dashboards', to: GH('0020_affiliate_dashboard.sql'), source: { release: 'supabase' } },
    { id: 'others', label: 'Run 0013, 0014, 0015 and 0019', to: repoFolder('supabase/migrations'), source: { waiting: 'supabase-0013-0019' } },
    { id: 'two-step', label: 'Two-step sign-in for this portal', to: GH('0012_owner_two_step_and_replies.sql'), source: { waiting: 'owner-two-step' } },
    { id: 'owner-email', label: 'Your email in Vercel (portal is yours only)', to: 'https://vercel.com/dashboard', source: { waiting: 'owner-email' } },
    { id: 'supabase', label: 'Supabase project', to: 'https://supabase.com/dashboard', source: { release: 'supabase' } },
    { id: 'voice', label: 'Read-aloud voice key in Vercel', to: 'https://vercel.com/dashboard', source: { release: 'voice' } },
    { id: 'quote-email', label: 'Quote emails (after the domain)', to: 'https://resend.com', source: { release: 'email' } },
    { id: 'network', label: 'Wider network access for the cloud', to: '/owner?s=todo', source: { release: 'network' } },
  ] },
  { id: 'payments', title: 'Payments', why: 'The day this is done, teachers can pay.', icon: CreditCard, color: '#c8f0dc', tasks: [
    { id: 'stripe', label: 'Open the Stripe account', to: '/owner?s=stripe', source: { waiting: 'stripe' } },
    { id: 'prices', label: 'Confirm the final prices', to: '/pricing', source: { waiting: 'sale-adds-up' } },
    { id: 'renewals', label: 'Renewing plans: 1, 3, 6 and 12 months', to: '/owner?s=stripe', source: { waiting: 'billing-intervals' } },
    { id: 'tester', label: 'Make the Pro test account', to: '/owner?s=access', source: { waiting: 'tester-account' } },
    { id: 'checkout', label: 'Checkout, customer portal, receipts', to: '/owner?s=stripe', source: { release: 'checkout' }, by: 'claudia' },
    { id: 'promo', label: 'Stripe promotion codes', to: '/owner?s=stripe', source: { release: 'promo' }, by: 'claudia' },
    { id: 'po', label: 'School purchase-order form', to: '/pricing/purchase-order', source: { release: 'po' }, by: 'claudia' },
    { id: 'limits', label: 'Plan limits enforced', to: '/owner?s=preview', source: { release: 'limits' }, by: 'claudia' },
    { id: 'codes', label: 'Access codes and beta plans', to: '/owner?s=access', source: { release: 'access-codes' }, by: 'claudia' },
  ] },
  { id: 'beta', title: 'Beta', why: 'Real classrooms play before anyone pays.', icon: UsersThree, color: '#fff1b8', tasks: [
    { id: 'bar', label: 'Set the ready-to-launch bar', to: '/owner?s=beta', source: { waiting: 'beta-bar' } },
    { id: 'code', label: 'Make the beta code', to: '/owner?s=access', source: { waiting: 'beta-code' } },
    { id: 'invites', label: 'Send the beta invites', to: '/owner?s=beta', source: { waiting: 'beta-invites' } },
    { id: 'pilots', label: '2 to 4 beta classrooms playing', to: '/owner?s=beta', source: { waiting: 'pilots' } },
    { id: 'filter', label: 'School web filter test', to: '/it', source: { release: 'filter' }, by: 'claudia' },
    { id: 'video', label: 'Demo video voice and footage', to: '/owner?s=marketing', source: { release: 'video' } },
    { id: 'pilot-report', label: 'Pilot results write-up', to: '/owner?s=beta', source: { release: 'pilot-report' }, by: 'claudia' },
  ] },
  { id: 'checks', title: 'Final checks', why: 'You play and approve every game.', icon: CheckSquare, color: '#ffe0c7', tasks: [
    { id: 'final', label: 'Play every game on iPad and laptop', to: '/owner?s=checklists', source: { list: 'final' } },
    { id: 'classic', label: 'Approve each Classic theme', to: '/owner?s=checklists', source: { list: 'classic' } },
    { id: 'help', label: 'Help pages up to date', to: '/owner?s=checklists', source: { list: 'help' } },
    { id: 'roster', label: 'Launch game roster', to: '/teacher/games', source: { release: 'roster' }, by: 'claudia' },
    { id: 'themes', label: 'Theme library and Theme Builder', to: '/themes', source: { release: 'themes' }, by: 'claudia' },
    { id: 'art', label: 'Buy avatar and theme art', to: '/owner?s=todo', source: { release: 'art' } },
    { id: 'a11y', label: 'Accessibility audit and report', to: '/accessibility/report', source: { release: 'a11y' }, by: 'claudia' },
    { id: 'security', label: 'Security review and backups', to: '/status', source: { release: 'security' }, by: 'claudia' },
    { id: 'devices', label: 'Device check', to: '/check', source: { release: 'devices' }, by: 'claudia' },
    { id: 'website', label: 'Website, help center, blog', to: '/help', source: { release: 'website' }, by: 'claudia' },
  ] },
  { id: 'live', title: 'Go live', why: 'Subscriptions open.', icon: RocketLaunch, color: '#f9c6e0', tasks: [
    { id: 'domain-live', label: 'Production domain live', to: 'https://vercel.com/dashboard', source: { release: 'domain-live' } },
    { id: 'rostering', label: 'Rostering developer accounts', to: '/owner?s=todo', source: { release: 'rostering' } },
    { id: 'approve', label: 'Approve the release', to: '/owner?s=release', source: { release: 'approve' } },
  ] },
];
