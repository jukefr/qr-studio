import Link from 'next/link';

import { localePath, type Locale } from '@/lib/i18n/locales';

export function Article({
  title,
  description,
  meta,
  locale,
  backLabel,
  children,
}: {
  title: string;
  description: string;
  meta: string;
  locale: Locale;
  backLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="wrap--prose" style={{ paddingBlock: 'clamp(2.5rem, 6vw, 4.5rem)' }}>
      <Link href={localePath(locale, '/guides')} className="mono muted">
        ← {backLabel}
      </Link>
      <h1 style={{ marginTop: '0.75rem' }}>{title}</h1>
      <p className="lede">{description}</p>
      <p className="mono muted" style={{ fontSize: 'var(--text-xs)', marginBottom: '2rem' }}>
        {meta}
      </p>
      <div className="prose">{children}</div>
    </div>
  );
}
