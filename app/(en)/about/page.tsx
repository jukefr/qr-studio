import type { Metadata } from 'next';

import { AboutPage } from '@/components/pages/about';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.about.meta, path: '/about' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <AboutPage locale={DEFAULT_LOCALE} t={t} />;
}
