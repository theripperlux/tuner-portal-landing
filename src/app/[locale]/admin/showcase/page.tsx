import type { Metadata } from 'next';
import { isAdminAuthConfigured, isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { getPrivacySettings, listAdminReferences } from '@/lib/showcase/store';
import { computeAdminSummary } from '@/lib/showcase/validation';
import { ShowcaseAdminClient } from '@/components/showcase/ShowcaseAdminClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Showcase Privacy & Reference Governance | TunerPortal Admin',
  robots: { index: false, follow: false },
};

export default async function AdminShowcasePage() {
  const configured = isAdminAuthConfigured();
  const authenticated = configured ? await isAuthorizedShowcaseAdmin() : false;

  const [initialRecords, initialSettings] = authenticated
    ? await Promise.all([listAdminReferences(), getPrivacySettings()])
    : [[], null];
  const initialSummary = authenticated ? computeAdminSummary(initialRecords) : null;

  return (
    <ShowcaseAdminClient
      configured={configured}
      initialAuthenticated={authenticated}
      initialRecords={initialRecords}
      initialSummary={initialSummary}
      initialSettings={initialSettings}
    />
  );
}
