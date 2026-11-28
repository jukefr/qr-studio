'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LOCALE_INFO, LOCALES, localePath, type Locale } from '@/lib/i18n/locales';

/**
 * The current path without its locale prefix. Links then point at the same
 * page in another language, not at that language's home page.
 */
function withoutLocale(pathname: string) {
  for (const locale of LOCALES) {
    if (locale === 'en') continue;
    if (pathname === `/${locale}`) return '/';
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1);
  }
  return pathname || '/';
}

export function LanguageSwitcher({
  locale,
  locales,
  label,
}: {
  locale: Locale;
  locales: Locale[];
  label: string;
}) {
  const pathname = usePathname() ?? '/';
  const base = withoutLocale(pathname);

  return (
    <nav className="lang-switch" aria-labelledby="language-heading">
      <h2 id="language-heading">{label}</h2>
      <ul>
        {locales.map((item) => (
          <li key={item}>
            <Link
              href={localePath(item, base)}
              hrefLang={item}
              lang={item}
              aria-current={item === locale ? 'page' : undefined}
            >
              {LOCALE_INFO[item].label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
