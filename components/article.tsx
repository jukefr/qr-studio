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
    <article className="wrap--prose article-page">
      <Link href={localePath(locale, '/guides')} className="article-back">
        {backLabel}
      </Link>
      <h1>{title}</h1>
      <p className="lede">{description}</p>
      <p className="article-meta">{meta}</p>
      <div className="prose">{children}</div>
    </article>
  );
}
