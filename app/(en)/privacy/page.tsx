import type { Metadata } from 'next';

import { PolicyPage } from '@/components/pages/policy';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.privacy.meta, path: '/privacy' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <PolicyPage locale={DEFAULT_LOCALE} t={t} page="privacy" />;
}
