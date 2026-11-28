import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { GuidePage, guideMetadataCopy } from '@/components/pages/guide';
import { guides, guideBySlug } from '@/lib/guides';
import { getMessages, routeLocale } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const parsed = routeLocale(locale);
  const guide = guideBySlug(slug);
  if (!parsed || !guide) notFound();
  const t = await getMessages(parsed);
  return pageMetadata({
    ...guideMetadataCopy(t, guide.slug),
    path: `/guides/${slug}`,
    locale: parsed,
    type: 'article',
  });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const parsed = routeLocale(locale);
  const guide = guideBySlug(slug);
  if (!parsed || !guide) notFound();
  const t = await getMessages(parsed);
  return <GuidePage locale={parsed} t={t} slug={guide.slug} />;
}
