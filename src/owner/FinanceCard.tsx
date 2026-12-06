import type { ReactNode } from 'react';
import SubTabs from './SubTabs';
import { t } from '../i18n';

// Finances and Subscriptions (owner, 2026-12-05: "Combine subscriptions,
// income forecast, and books to one general Finances and Subscriptions
// section with sub tabs as relevant"): Subscriptions, Income forecast,
// Books, and the Stripe setup steps that feed all three.
export default function FinanceCard({ subs, forecast, books, stripe }: { subs: ReactNode; forecast: ReactNode; books: ReactNode; stripe: ReactNode }) {
  return (
    <SubTabs section="finance" label={t('owner.finance')} tabs={[
      { id: 'subs', label: t('owner.subs'), body: subs },
      { id: 'forecast', label: t('owner.forecast'), body: forecast },
      { id: 'books', label: t('owner.books'), body: books },
      { id: 'stripe', label: t('owner.stripe'), body: stripe },
    ]} />
  );
}
