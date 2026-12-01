import type { Metadata } from 'next';
import Link from 'next/link';

// The global 404 bypasses the layouts, so it imports the house styles and fonts
// itself. That is the documented cost of serving a themed 404 from an app with
// two root layouts.
import 'bulma/css/versions/bulma-no-helpers.min.css';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/bulma-theme.css';
import '@/styles/app.css';

import { fontVariables } from '@/lib/fonts';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

export const metadata: Metadata = {
  title: `Page not found · ${site.name}`,
  robots: { index: false, follow: true },
};

/**
 * Unmatched URLs across the whole app. Multiple root layouts mean Next cannot
 * compose a 404 from a layout, so this file returns the document itself. The
 * locale is unknowable here, so it speaks the default one.
 */
export default async function GlobalNotFound() {
  const t = await getMessages(DEFAULT_LOCALE);

  return (
    <html lang={DEFAULT_LOCALE} dir="ltr" data-theme={site.theme} className={fontVariables}>
      <body>
        <main id="main" className="wrap--prose not-found-page">
          <h1>{t.notFound.title}</h1>
          <p className="lede">{t.notFound.lede}</p>

          <div className="actions">
            <Link href="/" className="button is-primary">
              {t.notFound.home}
            </Link>
            <Link href="/guides" className="button">
              {t.notFound.guides}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
