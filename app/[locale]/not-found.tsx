import type { Metadata } from 'next';

import { NotFoundPage } from '@/components/pages/not-found';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages, routeLocale } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

/**
 * Next renders this boundary without params during a static build, so the
 * locale is read defensively and falls back to English. The root layout still
 * carries the real `lang` and `dir` for the URL.
 */
type Props = { params?: Promise<{ locale?: string }> };

async function resolveLocale(params: Props['params']) {
  if (!params) return DEFAULT_LOCALE;
  const { locale } = await params;
  return (locale ? routeLocale(locale) : null) ?? DEFAULT_LOCALE;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const parsed = await resolveLocale(params);
  const t = await getMessages(parsed);
  return pageMetadata({
    title: t.notFound.metaTitle,
    description: t.notFound.lede,
    path: '/404',
    locale: parsed,
    noindex: true,
  });
}

export default async function NotFound({ params }: Props) {
  const parsed = await resolveLocale(params);
  const t = await getMessages(parsed);
  return <NotFoundPage locale={parsed} t={t} />;
}
