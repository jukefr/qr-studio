import type { Metadata, Viewport } from 'next';

import { SiteShell } from '@/components/site-shell';
import { DEFAULT_LOCALE, LOCALE_INFO } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { rootMetadata, rootViewport } from '@/lib/layout-meta';

export const metadata: Metadata = rootMetadata;
export const viewport: Viewport = rootViewport;

/**
 * One of the two root layouts. English lives at the unprefixed URLs, so this is
 * the layout for `/`, `/guides` and the rest of the English tree.
 */
export default async function EnglishLayout({ children }: { children: React.ReactNode }) {
  const t = await getMessages(DEFAULT_LOCALE);

  return (
    <SiteShell locale={DEFAULT_LOCALE} dir={LOCALE_INFO[DEFAULT_LOCALE].dir} t={t}>
      {children}
    </SiteShell>
  );
}
