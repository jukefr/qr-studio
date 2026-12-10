import type { ReactNode } from 'react';

// Bulma supplies the reset, forms and columns. This house style uses none of
// its helper classes, and the full build ships 200KB of them.
import 'bulma/css/versions/bulma-no-helpers.min.css';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/bulma-theme.css';
import '@/styles/app.css';

import { site } from '@/site.config';
import { fontVariables } from '@/lib/fonts';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Ads } from '@/components/ads';
import { Analytics } from '@/components/analytics';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

/**
 * The one shell both root layouts render. `lang` and `dir` are the only things
 * that change per locale, and they have to sit on `<html>` itself, which is why
 * there are two root layouts rather than one.
 */
export function SiteShell({
  locale,
  dir,
  t,
  children,
}: {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: Messages;
  children: ReactNode;
}) {
  return (
    <html lang={locale} dir={dir} data-theme={site.theme} className={fontVariables}>
      <body>
        <a className="skip-link" href="#main">
          {t.common.skipToContent}
        </a>
        <SiteHeader locale={locale} t={t.common} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} t={t.common} />
        <Ads locale={locale} t={t.common} />
        <Analytics />
        <script src="/js/overprint-slots.js" defer />
      </body>
    </html>
  );
}
