import type { ReactNode } from 'react';
import { Eye } from '@phosphor-icons/react';
import { t } from '../i18n';
import { UpgradeButton } from '../billing/Upgrade';

// A grayed preview of a paid feature on Free (owner, 2026-11-30: "show in the
// teachers portal all the tabs and one grayed out example from a random test
// class that should be the same for all examples ... like a preview"). Every
// preview uses the one Example class (src/teacher/exampleReport.ts), cannot be
// clicked, and sits under one line that names what Plus adds, with Upgrade.
// Teacher pages only, never a student page.
export default function PlanPreview({ title, children, plan = 'plus' }: { title: string; children: ReactNode; plan?: 'plus' | 'pro' }) {
  return (
    <section aria-label={title} className="grid gap-3 mt-6">
      <div className="flex flex-wrap items-center gap-3 rounded-panel border-std border-border bg-butter px-4 py-3">
        <Eye weight="bold" size={22} aria-hidden="true" />
        <p className="m-0 font-bold flex-1 min-w-48">{title}</p>
        <UpgradeButton suggest={plan} className="min-h-10 px-4 text-sm" />
      </div>
      <div className="relative">
        <div ref={(el) => el?.setAttribute('inert', '')} className="pointer-events-none select-none opacity-55 grayscale-[35%]" aria-hidden="true">{children}</div>
        <span className="absolute top-3 left-3 rounded-pill bg-[#1d1a33] text-white px-3 min-h-8 inline-flex items-center text-sm font-bold">{t('preview.example')}</span>
      </div>
    </section>
  );
}
