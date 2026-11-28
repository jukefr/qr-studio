import type { Metadata } from 'next';

import { FaqPage } from '@/components/pages/faq';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.faq.meta, path: '/faq' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <FaqPage locale={DEFAULT_LOCALE} t={t} />;
}
