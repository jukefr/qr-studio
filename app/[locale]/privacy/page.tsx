import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { PolicyPage } from '@/components/pages/policy';
import { getMessages, routeLocale } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const parsed = routeLocale(locale);
  if (!parsed) notFound();
  const t = await getMessages(parsed);
  return pageMetadata({ ...t.privacy.meta, path: '/privacy', locale: parsed });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const parsed = routeLocale(locale);
  if (!parsed) notFound();
  const t = await getMessages(parsed);
  return <PolicyPage locale={parsed} t={t} page="privacy" />;
}
