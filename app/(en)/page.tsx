import type { Metadata } from 'next';

import { HomePage } from '@/components/pages/home';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.home.meta, path: '/' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <HomePage locale={DEFAULT_LOCALE} t={t} />;
}
