import { useState, type FormEvent } from 'react';
import { EnvelopeSimple } from '@phosphor-icons/react';
import { t } from '../i18n';
import { buttonClasses, fieldClasses } from '../ui/kit';
import { sbCard } from './scrapbookA';

// The newsletter sign-up (owner, 2026-12-06: "newsletter at launch and blog
// posts sent as emails"): on the blog for the adults who read it (teachers,
// homeschool parents, club leaders, interventionists). Email only, with a
// clear yes; never on a student page.
export default function NewsletterSignup({ source = 'blog' }: { source?: string }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error' | 'setup'>('idle');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent || state === 'sending') return;
    const website = (new FormData(e.currentTarget).get('website') as string) || '';
    setState('sending');
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, consent, source, website }) });
      setState(res.ok ? 'done' : res.status === 503 || res.status === 404 ? 'setup' : 'error');
    } catch { setState('setup'); }
  }
  return (
    <section aria-labelledby="nl-title" className={`${sbCard} !bg-butter p-5 sm:p-6 grid gap-3`} data-newsletter>
      <h2 id="nl-title" className="m-0 font-heading font-bold text-2xl flex items-center gap-2"><EnvelopeSimple weight="bold" size={26} aria-hidden="true" />{t('news.title')}</h2>
      <p className="m-0 font-semibold">{t('news.sub')}</p>
      {state === 'done' ? <p role="status" className="m-0 font-bold">{t('news.done')}</p> : (
        <form onSubmit={submit} className="grid gap-3">
          <div className="flex flex-wrap gap-2.5 items-end">
            <label className="grid gap-1 font-bold text-sm grow min-w-[14rem]">{t('news.email')}
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} className={fieldClasses('md', 'w-full')} />
            </label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <button type="submit" disabled={!consent || state === 'sending'} className={buttonClasses('main', 'hover-pop')}>{t('news.join')}</button>
          </div>
          <label className="flex items-start gap-2 text-sm font-semibold">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0" />
            {t('news.consent')}
          </label>
          {state === 'error' && <p role="alert" className="m-0 font-bold">{t('news.error')}</p>}
          {state === 'setup' && <p role="status" className="m-0 font-bold">{t('news.soon')}</p>}
        </form>
      )}
    </section>
  );
}
