import Link from 'next/link';

import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

export function NotFoundPage({ locale, t }: { locale: Locale; t: Messages }) {
  return (
    <div className="wrap--prose not-found-page">
      <h1>{t.notFound.title}</h1>
      <p className="lede">{t.notFound.lede}</p>

      <div className="actions">
        <Link href={localePath(locale, '/')} className="button is-primary">
          {t.notFound.home}
        </Link>
        <Link href={localePath(locale, '/guides')} className="button">
          {t.notFound.guides}
        </Link>
      </div>
    </div>
  );
}
