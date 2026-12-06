import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Desktop, DeviceMobile, DotsSixVertical, EnvelopeSimple, PaperPlaneTilt, Plus, Trash } from '@phosphor-icons/react';
import { data } from '../../data';
import { useAsync } from '../../data/hooks';
import { t } from '../../i18n';
import type { StringKey } from '../../i18n/en';
import { Button, fieldClasses } from '../../ui/kit';
import { LISTS, TEMPLATES, blockId, postEmail, emailCheck, launchEmails, renderEmailHtml, type BlockKind, type EmailBlock, type EmailDraft } from './email';
import { POSTS } from '../../public/posts';

// The email designer and the launch-week email campaign (queue 302 and 328).
// Emails are built from blocks in the Brand Kit look: drag a block (or use
// the arrows on a tablet) to reorder it, type straight into it, and see the
// email on a phone or a computer as you go. Nothing sends without her Approve,
// and sending waits for Resend (Waiting on you: email-resend).
const EMAILS_KEY = 'marketing-emails';
const ADD: BlockKind[] = ['heading', 'text', 'button', 'image', 'divider'];
const nextTuesday = () => { const d = new Date(); d.setDate(d.getDate() + ((9 - d.getDay()) % 7 || 7)); return d.toLocaleDateString('en-CA'); };

export default function EmailDesigner() {
  // Wrapped so "nothing saved yet" (undefined) is told apart from "still loading".
  const { value: saved } = useAsync(async () => ({ list: await data.getSetting<EmailDraft[]>(EMAILS_KEY) }));
  const [emails, setEmails] = useState<EmailDraft[] | null>(null);
  const [at, setAt] = useState(0);
  const [device, setDevice] = useState<'phone' | 'computer'>('phone');
  const [drag, setDrag] = useState<number | null>(null);
  const timer = useRef<number>();
  useEffect(() => { if (saved && emails === null) setEmails(saved.list?.length ? saved.list : launchEmails(nextTuesday())); }, [saved, emails]);
  const list = useMemo(() => emails ?? [], [emails]);
  const email = list[Math.min(at, list.length - 1)];
  const html = useMemo(() => (email ? renderEmailHtml(email) : ''), [email]);
  if (!emails || !email) return <p className="dash-empty">{t('email.loading')}</p>;

  function save(next: EmailDraft[]) {
    setEmails(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void data.setSetting(EMAILS_KEY, next), 300);
  }
  const patch = (p: Partial<EmailDraft>) => save(list.map((e, i) => (i === at ? { ...e, ...p, by: 'owner' } : e)));
  const setBlocks = (blocks: EmailBlock[]) => patch({ blocks });
  const moveBlock = (from: number, to: number) => { if (to < 0 || to >= email.blocks.length || from === to) return; const bl = email.blocks.slice(); const [x] = bl.splice(from, 1); bl.splice(to, 0, x); setBlocks(bl); };
  const drop = (e: DragEvent, to: number) => { e.preventDefault(); if (drag !== null) moveBlock(drag, to); setDrag(null); };
  const checks = emailCheck(email);
  const fromPost = (slug: string) => { const p = POSTS.find((x) => x.slug === slug); if (!p) return; const d: EmailDraft = { id: `e-${blockId()}`, sendAt: `${nextTuesday()}T06:30`, status: 'draft', by: 'owner', template: 'post', ...postEmail(p) }; save([...list, d]); setAt(list.length); };
  const fromTemplate = (id: string) => { const tp = TEMPLATES.find((x) => x.id === id); if (!tp) return; const d: EmailDraft = { id: `e-${blockId()}`, name: tp.name, list: 'all', sendAt: `${nextTuesday()}T06:30`, status: 'draft', by: 'owner', template: id, ...tp.make() }; save([...list, d]); setAt(list.length); };

  return (
    <div className="grid gap-6">
      <p className="m-0 font-semibold max-w-[70ch]">{t('email.intro')}</p>
      <div className="grid xl:grid-cols-[15rem_minmax(0,1fr)_minmax(0,25rem)] lg:grid-cols-[14rem_minmax(0,1fr)] gap-6 items-start">
        {/* The emails: the team's launch week first, then hers. */}
        <nav aria-label={t('email.list')} className="grid gap-2">
          <ul className="grid gap-2 list-none p-0 m-0">
            {list.map((e, i) => (
              <li key={e.id}>
                <button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => setAt(i)}
                  className={`w-full text-left rounded-[12px] border px-3 py-2.5 grid gap-0.5 ${i === at ? 'border-[var(--dash-purple)] bg-[var(--dash-purple-soft)]' : 'border-[var(--dash-line)] bg-white hover:border-[var(--dash-purple)]'}`}>
                  <span className="font-bold text-sm leading-snug">{e.name}</span>
                  <span className="text-xs font-semibold text-muted">{new Date(e.sendAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                  <span className="dash-tag">{t(`email.status.${e.status}` as StringKey)}</span>
                </button>
              </li>
            ))}
          </ul>
          <label className="grid gap-1 text-sm font-bold mt-2">{t('email.new')}
            <select value="" onChange={(e) => fromTemplate(e.target.value)} className={fieldClasses('sm')}>
              <option value="">{t('email.pickTemplate')}</option>
              {TEMPLATES.map((tp) => <option key={tp.id} value={tp.id}>{tp.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">{t('email.fromPost')}
            <select value="" onChange={(e) => fromPost(e.target.value)} className={fieldClasses('sm')}>
              <option value="">{t('email.pickPost')}</option>
              {POSTS.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </label>
        </nav>

        {/* The email's details and its blocks. */}
        <section className="grid gap-5 min-w-0" aria-label={t('email.editor')}>
          <div className="grid sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm font-bold sm:col-span-2 xl:col-span-1 2xl:col-span-2">{t('email.subject')}<input value={email.subject} maxLength={120} onChange={(e) => patch({ subject: e.target.value })} className={fieldClasses('md')} /></label>
            <label className="grid gap-1 text-sm font-bold sm:col-span-2 xl:col-span-1 2xl:col-span-2">{t('email.preview')}<input value={email.preview} maxLength={150} onChange={(e) => patch({ preview: e.target.value })} className={fieldClasses('md')} /></label>
            <label className="grid gap-1 text-sm font-bold min-w-0">{t('email.to')}<select value={email.list} onChange={(e) => patch({ list: e.target.value as EmailDraft['list'] })} className={fieldClasses('md', 'w-full min-w-0')}>{LISTS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</select></label>
            <label className="grid gap-1 text-sm font-bold min-w-0">{t('email.when')}<input type="datetime-local" value={email.sendAt} onChange={(e) => e.target.value && patch({ sendAt: e.target.value })} className={fieldClasses('md', 'w-full min-w-0')} /></label>
          </div>
          <ol className="grid gap-2 list-none p-0 m-0" aria-label={t('email.blocks')}>
            {email.blocks.map((bl, i) => (
              <li key={bl.id} draggable onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, i)} onDragEnd={() => setDrag(null)}
                className={`rounded-[12px] border bg-white p-3 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 items-start ${drag === i ? 'opacity-50 border-[var(--dash-purple)]' : 'border-[var(--dash-line)]'}`}>
                <span className="pt-2 cursor-grab text-muted" aria-hidden="true"><DotsSixVertical size={18} weight="bold" /></span>
                <div className="grid gap-1.5 min-w-0">
                  <span className="text-xs font-bold uppercase tracking-wide text-muted">{t(`email.block.${bl.kind}` as StringKey)}</span>
                  {bl.kind === 'text' && <textarea aria-label={t('email.block.text')} value={bl.text ?? ''} rows={Math.min(12, Math.max(3, Math.ceil((bl.text ?? '').length / 48) + (bl.text ?? '').split('\n').length - 1))} onChange={(e) => setBlocks(email.blocks.map((x) => (x.id === bl.id ? { ...x, text: e.target.value } : x)))} className={fieldClasses('sm')} />}
                  {(bl.kind === 'heading' || bl.kind === 'button') && <input aria-label={t(`email.block.${bl.kind}` as StringKey)} value={bl.text ?? ''} onChange={(e) => setBlocks(email.blocks.map((x) => (x.id === bl.id ? { ...x, text: e.target.value } : x)))} className={fieldClasses('sm')} />}
                  {bl.kind === 'button' && <input aria-label={t('email.link')} value={bl.href ?? ''} onChange={(e) => setBlocks(email.blocks.map((x) => (x.id === bl.id ? { ...x, href: e.target.value } : x)))} className={fieldClasses('sm')} />}
                  {bl.kind === 'image' && (
                    <>
                      <input aria-label={t('email.imageAlt')} placeholder={t('email.imageAlt')} value={bl.alt ?? ''} onChange={(e) => setBlocks(email.blocks.map((x) => (x.id === bl.id ? { ...x, alt: e.target.value } : x)))} className={fieldClasses('sm')} />
                      <input aria-label={t('email.imageSrc')} placeholder={t('email.imageSrc')} value={bl.src ?? ''} onChange={(e) => setBlocks(email.blocks.map((x) => (x.id === bl.id ? { ...x, src: e.target.value } : x)))} className={fieldClasses('sm')} />
                    </>
                  )}
                </div>
                <span className="flex flex-col gap-1">
                  <button type="button" aria-label={t('email.up')} disabled={i === 0} onClick={() => moveBlock(i, i - 1)} className="w-8 h-8 rounded-full border border-[var(--dash-line)] grid place-items-center disabled:opacity-30"><ArrowUp size={14} aria-hidden="true" /></button>
                  <button type="button" aria-label={t('email.down')} disabled={i === email.blocks.length - 1} onClick={() => moveBlock(i, i + 1)} className="w-8 h-8 rounded-full border border-[var(--dash-line)] grid place-items-center disabled:opacity-30"><ArrowDown size={14} aria-hidden="true" /></button>
                  <button type="button" aria-label={t('email.remove')} onClick={() => setBlocks(email.blocks.filter((x) => x.id !== bl.id))} className="w-8 h-8 rounded-full border border-[var(--dash-line)] grid place-items-center"><Trash size={14} aria-hidden="true" /></button>
                </span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold">{t('email.add')}</span>
            {ADD.map((k) => <Button key={k} size="sm" onClick={() => setBlocks([...email.blocks, { id: blockId(), kind: k, text: k === 'button' ? 'Open Gamify' : k === 'divider' ? undefined : '' }])}><Plus size={14} aria-hidden="true" />{t(`email.block.${k}` as StringKey)}</Button>)}
          </div>
        </section>

        {/* The preview on a phone or a computer, the checks and her OK. */}
        <section className="grid gap-4 lg:col-span-2 xl:col-span-1 min-w-0" aria-label={t('email.previewLabel')}>
          <div className="flex items-center gap-2" role="radiogroup" aria-label={t('email.device')}>
            {(['phone', 'computer'] as const).map((d) => (
              <button key={d} type="button" role="radio" aria-checked={device === d} onClick={() => setDevice(d)} className={`min-h-10 px-3 rounded-full border font-bold text-sm inline-flex items-center gap-1.5 ${device === d ? 'border-[var(--dash-purple)] bg-[var(--dash-purple-soft)] text-[var(--dash-purple)]' : 'border-[var(--dash-line)] bg-white'}`}>
                {d === 'phone' ? <DeviceMobile size={16} aria-hidden="true" /> : <Desktop size={16} aria-hidden="true" />}{t(`email.${d}` as StringKey)}
              </button>
            ))}
          </div>
          <div className="rounded-[12px] border border-[var(--dash-line)] bg-white p-3 grid gap-1">
            <span className="flex items-center gap-2 text-sm font-bold"><EnvelopeSimple size={16} aria-hidden="true" />Gamify</span>
            <span className="text-sm font-bold truncate">{email.subject || t('email.noSubject')}</span>
            <span className="text-xs font-semibold text-muted truncate">{email.preview}</span>
          </div>
          <Preview html={html} width={device === 'phone' ? 360 : 640} />
          {checks.length ? (
            <ul className="grid gap-1 list-none p-0 m-0 text-sm font-semibold" aria-label={t('email.checks')}>{checks.map((c) => <li key={c} className="rounded-[10px] bg-[#fff4e5] px-3 py-2">{c}</li>)}</ul>
          ) : <p className="m-0 text-sm font-bold text-[#166534]">{t('email.checksPass')}</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" disabled={checks.length > 0 || email.status === 'approved'} onClick={() => patch({ status: 'approved' })}><Check size={16} aria-hidden="true" />{email.status === 'approved' ? t('email.approved') : t('email.approve')}</Button>
            {email.status === 'approved' && <Button onClick={() => patch({ status: 'draft' })}>{t('email.unapprove')}</Button>}
            <Button disabled title={t('email.testWaits')}><PaperPlaneTilt size={16} aria-hidden="true" />{t('email.test')}</Button>
          </div>
          <p className="m-0 text-xs font-semibold text-muted">{t('email.law')}</p>
        </section>
      </div>
    </div>
  );
}

// The email at its real width (a phone 360px, a computer 640px), scaled down
// to fit the column so nothing is cut off.
function Preview({ html, width }: { html: string; width: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(width);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setRoom(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(1, room / width);
  // As tall as the email itself, so the footer and its mailing address always
  // show (reviewer, 2026-12-06). Same-origin with no scripts, only to measure.
  const [height, setHeight] = useState(560);
  const measure = (f: HTMLIFrameElement) => { const h = f.contentDocument?.documentElement.scrollHeight; if (h) setHeight(Math.max(320, h + 4)); };
  return (
    <div ref={box} className="relative w-full min-w-0 overflow-hidden" style={{ height: height * scale }}>
      <iframe title={t('email.previewLabel')} srcDoc={html} sandbox="allow-same-origin" onLoad={(e) => measure(e.currentTarget)} className="absolute top-0 border border-[var(--dash-line)] rounded-[12px] bg-white origin-top-left"
        style={{ width, height, transform: `scale(${scale})`, left: scale < 1 ? 0 : (room - width) / 2 }} />
    </div>
  );
}
