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
        <header className="site-head">
          <div className="wrap site-head__inner">
            <Link href="/" className="brand">
              <svg
                className="brand__mark"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                aria-hidden="true"
              >
                <rect width="24" height="24" className="brand__stock" />
                <rect x="0" y="0" width="15" height="24" className="brand__pass-1" />
                <rect x="10" y="0" width="14" height="24" className="brand__pass-2" />
                <path
                  d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM14 14h3v3h-3zM18 18h3v3h-3z"
                  className="brand__ink"
                />
              </svg>
              <span>{site.name}</span>
            </Link>
          </div>
        </header>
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
