import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AboutPage } from '@/components/pages/about';
import { getMessages, routeLocale } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const parsed = routeLocale(locale);
  if (!parsed) notFound();
  const t = await getMessages(parsed);
  return pageMetadata({ ...t.about.meta, path: '/about', locale: parsed });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const parsed = routeLocale(locale);
  if (!parsed) notFound();
  const t = await getMessages(parsed);
  return <AboutPage locale={parsed} t={t} />;
}
