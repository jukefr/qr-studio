'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { site } from '@/site.config';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

/** The config still carries hrefs; the words come from the message file. */
const LABELS: Record<string, keyof Messages['common']['nav']> = {
  '/': 'home',
  '/guides': 'guides',
  '/faq': 'faq',
  '/about': 'about',
};

function isActive(pathname: string, href: string) {
  if (pathname === href) return true;
  return href !== '/' && pathname.startsWith(`${href}/`);
}

export function SiteHeader({ locale, t }: { locale: Locale; t: Messages['common'] }) {
  const pathname = usePathname() ?? '/';

  return (
    <header className="site-head">
      <div className="wrap site-head__inner">
        <Link href={localePath(locale, '/')} className="brand">
          <span className="brand__mark" aria-hidden="true">
            QR
          </span>
          {site.name}
        </Link>

        <nav className="site-nav" aria-label={t.mainNavLabel}>
          {site.nav.map((item, index) => {
            const href = localePath(locale, item.href);
            const key = LABELS[item.href];
            return (
              <Link
                key={item.href}
                href={href}
                className="site-nav__link"
                aria-current={isActive(pathname, href) ? 'page' : undefined}
                data-optional={index > 2 ? '' : undefined}
              >
                {key ? t.nav[key] : item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
