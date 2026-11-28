import type { Metadata } from 'next';

import { GuidesPage } from '@/components/pages/guides';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.guides.meta, path: '/guides' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <GuidesPage locale={DEFAULT_LOCALE} t={t} />;
}
