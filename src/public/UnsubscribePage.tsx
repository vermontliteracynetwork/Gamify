import { useState, type FormEvent } from 'react';
import { t } from '../i18n';
import { buttonClasses, fieldClasses } from '../ui/kit';
import PublicFooter from './PublicFooter';

// Unsubscribe (every Gamify email's footer links here; the law, CAN-SPAM, asks
// for a working way out). One field, one button.
export default function UnsubscribePage() {
  const [email, setEmail] = useState(() => new URLSearchParams(window.location.search).get('email') ?? '');
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, unsubscribe: true }) });
      setState(res.ok ? 'done' : 'error');
    } catch { setState('error'); }
  }
  return (
    <>
      <main className="max-w-xl mx-auto px-4 py-12 grid gap-5 min-h-[calc(100dvh-12rem)] content-center">
        <h1 className="title-bubble m-0 text-4xl">{t('unsub.title')}</h1>
        {state === 'done' ? <p role="status" className="m-0 text-lg font-bold">{t('unsub.done')}</p> : (
          <form onSubmit={submit} className="grid gap-3">
            <label className="grid gap-1 font-bold">{t('news.email')}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} className={fieldClasses('md', 'w-full')} /></label>
            <button type="submit" className={buttonClasses('main', 'justify-self-start')}>{t('unsub.go')}</button>
            {state === 'error' && <p role="alert" className="m-0 font-bold">{t('unsub.error')}</p>}
          </form>
        )}
      </main>
      <PublicFooter />
    </>
  );
}
