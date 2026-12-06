import { lazy, Suspense } from 'react';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { CrayonPowerUp, UNIVERSAL_POWERS } from '../brand/CrayonKit';
import { PLAYER_ICONS } from '../engine/TeamBadge';
import Loading from '../ui/Loading';
import { t } from '../i18n';

const BrandPage = lazy(() => import('../brand/BrandPage'));

// Design (owner, 2026-12-05: "Add a design tab to the developer portal that
// will show all the mockups for every Frame, view, etc. for every game and
// universal component. I want the new /brand brand kit patterns, colors,
// sounds, default power ups, default players pictures, team icons, etc.
// everything to be show in the design tab for my review in one quick easy
// place"). On top, the pieces every game shares at a glance (the player
// pictures and team icons, every default power-up); under it, the whole Brand Kit with every
// mockup, view, game, sound and pattern, in its own tabs.
const nice = (file: string) => file.split('/').pop()!.replace('.webp', '').replace(/-/g, ' ');

// Rainbow Fish and Old Boot are Cast and Catch catches, not on her chart (2026-12-05).
const CATCHES = new Set(['rainbow-fish', 'boot']);

function Strip({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="dash-card" aria-labelledby={id}>
      <h2 id={id} className="m-0 font-bold text-lg">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignCard() {
  return (
    <div className="grid gap-6">
      {/* One set: the same 10 round pictures are the player pictures and the team icons (owner, 2026-12-05). */}
      <Strip id="design-players" title={t('design.players')}>
        <ul className="flex flex-wrap gap-4 list-none p-0 m-0">
          {PLAYER_ICONS.map((src) => <li key={src} className="grid justify-items-center gap-1 text-xs font-semibold capitalize"><img src={src} alt="" className="w-16 h-16" />{nice(src)}</li>)}
        </ul>
      </Strip>
      <Strip id="design-powers" title={t('design.powers')}>
        {/* Only her approved set (owner, 2026-12-06: "these are NOT my approved
            power ups. why are they on my developer portal?!"): the crayon kit
            power-ups on her power-up chart, with their one Classic name, what
            they do and the games they are in. The old black-line drawings in
            src/theme/classicItems.tsx are never shown here. */}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4 list-none p-0 m-0">
          {UNIVERSAL_POWERS.filter((p) => !CATCHES.has(p.id)).map((p) => (
            <li key={p.id} className="grid justify-items-center content-start gap-1 text-center">
              <CrayonPowerUp id={p.id} size={72} />
              <span className="text-sm font-bold">{p.name}</span>
              <span className="text-xs text-muted leading-snug">{p.job}</span>
              <span className="text-[0.7rem] font-semibold text-muted leading-snug">{p.games}</span>
            </li>
          ))}
        </ul>
      </Strip>
      <section className="grid gap-3" aria-labelledby="design-kit">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="design-kit" className="m-0 font-bold text-lg">{t('design.kit')}</h2>
          <Link to="/brand" target="_blank" className="dash-link">{t('design.open')}<ArrowSquareOut size={14} aria-hidden="true" /></Link>
        </div>
        <Suspense fallback={<Loading tall={false} />}><BrandPage embedded /></Suspense>
      </section>
    </div>
  );
}
