import { BANNED, NARROW_GRADE, SAYS_K12, withoutIdeaBands } from './plan';

// Email marketing (owner, 2026-12-05, queue 302: a drag-and-drop email
// designer in the Brand Kit look with saved templates, phone and computer
// preview, her Approve before anything sends; 2026-12-06, queue 328:
// "Marketing team also needs to be responsible for email marketing campaigns.
// We will do the same as with social media and do what is recommended for the
// one week campaign and change after"). Emails go only to adults who signed
// up (teachers, homeschool parents, admins), never students. Sending runs on
// the server through Resend from a side address once it is set up (Waiting on
// you: email-resend); every email carries an unsubscribe link and the
// business mailing address (CAN-SPAM).
export type BlockKind = 'heading' | 'text' | 'button' | 'image' | 'divider';
export interface EmailBlock { id: string; kind: BlockKind; text?: string; href?: string; src?: string; alt?: string }
export type ListId = 'all' | 'free' | 'plus' | 'pro' | 'beta' | 'newsletter';
export type EmailStatus = 'draft' | 'needs-ok' | 'approved' | 'sent';
export interface EmailDraft {
  id: string; name: string; subject: string; preview: string; list: ListId; sendAt: string; // yyyy-mm-ddThh:mm Eastern
  blocks: EmailBlock[]; status: EmailStatus; by: 'team' | 'owner'; template?: string;
}

export const LISTS: { id: ListId; label: string; who: string }[] = [
  { id: 'all', label: 'Everyone who signed up', who: 'Every adult with a Gamify account or beta application who agreed to emails' },
  { id: 'free', label: 'Free teachers', who: 'Teachers on the free plan' },
  // Blog readers who said yes on the blog sign-up (owner, 2026-12-06; migration 0024).
  { id: 'newsletter', label: 'Newsletter', who: 'Newsletter sign-ups from the blog' },
  { id: 'plus', label: 'Plus', who: 'Plus subscribers (from Stripe)' },
  { id: 'pro', label: 'Pro', who: 'Pro subscribers (from Stripe)' },
  { id: 'beta', label: 'Beta testers', who: 'Approved beta testers' },
];

// The Brand Kit, in colors every email app shows (no web fonts: email apps
// drop them, so the body falls back to a plain sans-serif).
export const EMAIL_COLORS = { ground: '#ddd6ff', panel: '#fffdf6', ink: '#1d1a33', accent: '#fff1b8', coral: '#f4a6a6', muted: '#5b5870' };
export const SITE = '{site}'; // the domain once it is live (learngamify.com)

let n = 0;
export const blockId = () => `b${Date.now().toString(36)}${(n++).toString(36)}`;
const b = (kind: BlockKind, extra: Partial<EmailBlock> = {}): EmailBlock => ({ id: blockId(), kind, ...extra });

export const TEMPLATES: { id: string; name: string; make: () => Pick<EmailDraft, 'subject' | 'preview' | 'blocks'> }[] = [
  { id: 'newsletter', name: 'Newsletter', make: () => ({ subject: 'This month in Gamify', preview: 'New games, a classroom idea and one tip for Friday review', blocks: [
    b('heading', { text: 'This month in Gamify' }), b('text', { text: 'Here is what is new, one idea to try with your class this week, and a quick tip.' }),
    b('image', { alt: 'A class playing a Gamify game together on one screen' }), b('heading', { text: 'Try this week' }), b('text', { text: 'Turn any question set into a whole-class game on one device, for any grade K-12.' }),
    b('button', { text: 'Open Gamify', href: `${SITE}/teacher` }), b('divider'), b('text', { text: 'Made by a teacher, for every learner.' })] }) },
  { id: 'launch', name: 'Launch', make: () => ({ subject: 'Gamify is here', preview: 'Turn any question set into a game your whole class plays', blocks: [
    b('heading', { text: 'Gamify is here' }), b('text', { text: 'One question set becomes a game the whole class plays on one screen, or on their own devices. Any grade K-12, no student accounts, no ads.' }),
    b('image', { alt: 'The Gamify game picker' }), b('button', { text: 'Start free', href: `${SITE}/pricing` }), b('text', { text: 'Early launch pricing ends in 7 days.' })] }) },
  { id: 'welcome', name: 'Welcome', make: () => ({ subject: 'Welcome to Gamify', preview: 'Your first game takes about two minutes', blocks: [
    b('heading', { text: 'Welcome to Gamify' }), b('text', { text: 'Pick a question set, pick a game, press start. That is it. Here is the fastest way to your first class game.' }),
    b('button', { text: 'Make my first game', href: `${SITE}/teacher/activity` }), b('divider'), b('text', { text: 'Reply to this email any time; a real person reads it.' })] }) },
  { id: 'beta', name: 'Beta invite', make: () => ({ subject: 'Help shape Gamify: join the beta', preview: 'Pro free while you test it with your class', blocks: [
    b('heading', { text: 'Join the Gamify beta' }), b('text', { text: 'We are looking for teachers to play Gamify with their classes and tell us what works. Beta testers get Pro free while they test.' }),
    b('button', { text: 'Apply for the beta', href: `${SITE}/beta` }), b('text', { text: 'Any grade K-12, any subject.' })] }) },
];

// A blog post as an email (owner, 2026-12-06: "blog posts sent as emails"):
// its title, summary and a button to read it, to the Newsletter list. The team
// drafts; she approves each before it sends.
export function postEmail(p: { slug: string; title: string; summary: string }): Pick<EmailDraft, 'name' | 'subject' | 'preview' | 'blocks' | 'list'> {
  return { name: `Blog: ${p.title}`, subject: p.title, preview: p.summary.slice(0, 140), list: 'newsletter', blocks: [
    b('heading', { text: p.title }), b('text', { text: p.summary }),
    b('button', { text: 'Read the post', href: `${SITE}/blog/${p.slug}` }), b('divider'), b('text', { text: 'New posts come to your inbox. Made by a teacher, for every learner.' })] };
}

// The launch-week emails, from the posting rhythm (rhythm.ts: 4 emails, day 1,
// 3, 6 and 7). The team drafts; she approves each.
export function launchEmails(day1: string): EmailDraft[] {
  const at = (day: number, time: string) => { const d = new Date(`${day1}T12:00:00`); d.setDate(d.getDate() + day - 1); return `${d.toLocaleDateString('en-CA')}T${time}`; };
  const from = (id: string, t: string, day: number, time: string, name: string, list: ListId, over: Partial<EmailDraft> = {}): EmailDraft =>
    ({ id, name, list, sendAt: at(day, time), status: 'needs-ok', by: 'team', template: t, ...TEMPLATES.find((x) => x.id === t)!.make(), ...over });
  return [
    from('e-launch-1', 'launch', 1, '06:30', 'Day 1: launch and sale', 'all'),
    from('e-launch-3', 'beta', 3, '06:30', 'Day 3: beta invite and demo', 'free'),
    from('e-launch-6', 'newsletter', 6, '19:00', 'Day 6: Sunday reminder', 'all', { subject: 'Plan Friday review in 2 minutes', preview: 'Early launch pricing ends tomorrow' }),
    from('e-launch-7', 'launch', 7, '06:30', 'Day 7: sale ends tonight', 'free', { subject: 'Early launch pricing ends tonight', preview: 'Last day for the launch price' }),
  ];
}

// The checks a computer can make before her OK (marketing bible: truth, K-12,
// banned names, email law). The Marketing Director runs the rest.
export function emailCheck(d: EmailDraft): string[] {
  const out: string[] = [];
  const words = [d.subject, d.preview, ...d.blocks.map((x) => x.text ?? '')].join(' ');
  if (!d.subject.trim()) out.push('Needs a subject line.');
  if (d.subject.length > 60) out.push('Subject is over 60 characters; phones cut it off.');
  if (!d.preview.trim()) out.push('Needs preview text (the line after the subject in the inbox).');
  if (d.blocks.filter((x) => x.kind === 'button').length !== 1) out.push('Use exactly one button: one clear next step.');
  if (d.blocks.some((x) => x.kind === 'image' && !x.alt?.trim())) out.push('Every picture needs a description for screen readers and blocked images.');
  const low = words.toLowerCase();
  const banned = BANNED.find((w) => low.includes(w));
  if (banned) out.push(`Remove "${banned}" (other brands and hype words never go in our emails).`);
  if (NARROW_GRADE.test(withoutIdeaBands(words)) && !SAYS_K12.test(words)) out.push('Gamify is always K-12: say K-12 beside any grade.');
  return out;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The email as email apps will show it: tables and inline styles only.
export function renderEmailHtml(d: EmailDraft, address = '{business mailing address}'): string {
  const C = EMAIL_COLORS;
  const font = "font-family:Helvetica,Arial,sans-serif;";
  const rows = d.blocks.map((x) => {
    switch (x.kind) {
      case 'heading': return `<tr><td style="${font}padding:8px 32px 4px;font-size:26px;line-height:1.2;font-weight:700;color:${C.ink}">${esc(x.text ?? '')}</td></tr>`;
      case 'text': return `<tr><td style="${font}padding:8px 32px;font-size:16px;line-height:1.55;color:${C.ink}">${esc(x.text ?? '').replace(/\n/g, '<br>')}</td></tr>`;
      case 'button': return `<tr><td style="padding:16px 32px"><a href="${esc(x.href ?? SITE)}" style="${font}display:inline-block;background:${C.accent};color:${C.ink};border:2px solid ${C.ink};border-radius:999px;padding:12px 26px;font-size:16px;font-weight:700;text-decoration:none">${esc(x.text ?? 'Open Gamify')}</a></td></tr>`;
      case 'image': return `<tr><td style="padding:12px 32px">${x.src ? `<img src="${esc(x.src)}" alt="${esc(x.alt ?? '')}" width="536" style="display:block;width:100%;height:auto;border:2px solid ${C.ink};border-radius:14px">` : `<div style="${font}border:2px dashed ${C.muted};border-radius:14px;padding:48px 16px;text-align:center;color:${C.muted};font-size:14px">Picture: ${esc(x.alt ?? '')}</div>`}</td></tr>`;
      case 'divider': return `<tr><td style="padding:12px 32px"><div style="border-top:2px solid ${C.ink};opacity:.15"></div></td></tr>`;
    }
  }).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.subject)}</title></head>`
    + `<body style="margin:0;background:${C.ground}"><span style="display:none;max-height:0;overflow:hidden">${esc(d.preview)}</span>`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground}"><tr><td align="center" style="padding:24px 12px">`
    + `<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${C.panel};border:2px solid ${C.ink};border-radius:20px">`
    + `<tr><td style="${font}padding:24px 32px 8px;font-size:22px;font-weight:800;letter-spacing:.02em;color:${C.ink}">GAMIFY</td></tr>${rows}<tr><td style="height:16px"></td></tr></table>`
    + `<p style="${font}max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:${C.ink}">You get this because you signed up for Gamify. <a href="${SITE}/unsubscribe" style="color:${C.ink}">Unsubscribe</a><br>Gamify, ${esc(address)}</p>`
    + `</td></tr></table></body></html>`;
}
