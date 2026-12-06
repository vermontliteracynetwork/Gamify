import { useState } from 'react';
import { Link } from 'react-router-dom';
import AstroCard from './AstroCard';
import { ArrowSquareOut, MoonStars, Star, WarningCircle } from '@phosphor-icons/react';
import { BRIEF_SCHEDULE, BRIEF_URL, briefTodos } from './brief';
import { MOON_DAY, WINDOWS, WINDOW_DATES, moonLongitude, signOf } from './astro';
import { useBrief } from './CeoCard';
import { t } from '../i18n';

// The Daily Brief as the top of the dashboard (owner, 2026-12-05: "remove
// tab and instead create a header section on the dashboard that shows my
// morning brief like a simple dashboard, morning newspaper view. Rename it
// Daily Brief"). A masthead between two rules, then three columns read left
// to right like a front page: the lead (the CEO's full update), her to-dos
// today, and the stars (her astrology reading, kept from the old tab:
// "without removing the real information behind it").
export default function DailyBrief() {
  const lead = useBrief();
  const [reading, setReading] = useState(false);
  const todos = briefTodos().slice(0, 4);
  const now = new Date();
  const moon = signOf(moonLongitude(now));
  const today = now.toISOString().slice(0, 10);
  const windowNow = WINDOWS.find((w) => { const r = WINDOW_DATES[w.id]; return r && r[0] <= today && r[1] >= today; });
  return (
    <section className="daily-brief" aria-labelledby="daily-brief-h">
      <header className="daily-brief-mast">
        <p className="daily-brief-date">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h2 id="daily-brief-h" className="daily-brief-title">{t('owner.brief')}</h2>
        <a href={BRIEF_URL} target="_blank" rel="noreferrer" className="daily-brief-more">{t('brief.full')}<ArrowSquareOut size={16} aria-hidden="true" /></a>
      </header>
      <div className="daily-brief-cols">
        <article className="daily-brief-col" aria-labelledby="db-lead">
          <h3 id="db-lead" className="daily-brief-kicker">{t('brief.lead')}</h3>
          <ul className="daily-brief-list">{lead.map((l) => <li key={l}>{l}</li>)}</ul>
        </article>
        <article className="daily-brief-col" aria-labelledby="db-todo">
          <h3 id="db-todo" className="daily-brief-kicker">{t('brief.todos')}</h3>
          {todos.length ? (
            <ul className="daily-brief-list">
              {todos.map((x) => (
                <li key={x.text} className="flex gap-2 items-start">
                  {x.urgent ? <WarningCircle size={18} weight="fill" className="shrink-0 mt-0.5 text-[#c8102e]" aria-label={t('brief.urgent')} /> : <Star size={18} weight="fill" className="shrink-0 mt-0.5 text-[#6a45f0]" aria-hidden="true" />}
                  <span>{x.to ? <Link to={x.to} className="font-bold">{x.text}</Link> : <b>{x.text}</b>}</span>
                </li>
              ))}
            </ul>
          ) : <p className="m-0 font-semibold">{t('brief.nothing')}</p>}
          <Link to="/owner?s=todo" className="dash-link !px-0 justify-self-start">{t('brief.allTodo')}</Link>
        </article>
        <article className="daily-brief-col" aria-labelledby="db-stars">
          <h3 id="db-stars" className="daily-brief-kicker flex items-center gap-1.5"><MoonStars size={16} aria-hidden="true" />{t('brief.stars')}</h3>
          <p className="m-0 font-bold">{t('brief.moon', { sign: moon })}</p>
          <p className="m-0">{MOON_DAY[moon].focus}</p>
          {windowNow && <p className="m-0 text-sm"><b>{windowNow.when}: </b>{windowNow.step}</p>}
          <button type="button" aria-expanded={reading} onClick={() => setReading(!reading)} className="dash-link !px-0 justify-self-start">{reading ? t('brief.readingHide') : t('brief.reading')}</button>
        </article>
      </div>
      {/* The whole astrology reading, kept from the old tab. */}
      {reading && <AstroCard />}
      <p className="daily-brief-foot">{BRIEF_SCHEDULE}</p>
    </section>
  );
}
