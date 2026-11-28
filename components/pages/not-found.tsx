import Link from 'next/link';

import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

export function NotFoundPage({ locale, t }: { locale: Locale; t: Messages }) {
  return (
    <div className="wrap--prose" style={{ paddingBlock: 'clamp(4rem, 10vw, 8rem)' }}>
      <p className="eyebrow">{t.notFound.eyebrow}</p>
      <h1 style={{ marginBottom: '0.5rem' }}>{t.notFound.title}</h1>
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
