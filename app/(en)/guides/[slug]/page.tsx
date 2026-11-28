import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { GuidePage, guideMetadataCopy } from '@/components/pages/guide';
import { guides, guideBySlug } from '@/lib/guides';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({
    ...guideMetadataCopy(t, guide.slug),
    path: `/guides/${slug}`,
    type: 'article',
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();
  const t = await getMessages(DEFAULT_LOCALE);
  return <GuidePage locale={DEFAULT_LOCALE} t={t} slug={guide.slug} />;
}
