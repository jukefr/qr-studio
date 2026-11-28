import type { Metadata } from 'next';

import { NotFoundPage } from '@/components/pages/not-found';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({
    title: t.notFound.metaTitle,
    description: t.notFound.lede,
    path: '/404',
    noindex: true,
  });
}

export default async function NotFound() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <NotFoundPage locale={DEFAULT_LOCALE} t={t} />;
}
