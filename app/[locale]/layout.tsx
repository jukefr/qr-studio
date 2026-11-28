import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';

import { SiteShell } from '@/components/site-shell';
import { LOCALE_INFO } from '@/lib/i18n/locales';
import { getMessages, routeLocale, translatedLocales } from '@/lib/i18n/messages';
import { rootMetadata, rootViewport } from '@/lib/layout-meta';

export const metadata: Metadata = rootMetadata;
export const viewport: Viewport = rootViewport;

/** Only the locales that ship a message file get a route. */
export const dynamicParams = false;

export function generateStaticParams() {
  return translatedLocales().map((locale) => ({ locale }));
}

/**
 * The second root layout. `<html lang>` and `<html dir>` have to sit above the
 * page, so a locale can only get its own values through a root layout of its
 * own rather than a nested one.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // `routeLocale` rejects an unknown code and the default one, so /en and /xx
  // both fall to the 404 rather than rendering English under a prefix.
  const parsed = routeLocale(locale);
  if (!parsed) notFound();

  const t = await getMessages(parsed);

  return (
    <SiteShell locale={parsed} dir={LOCALE_INFO[parsed].dir} t={t}>
      {children}
    </SiteShell>
  );
}
