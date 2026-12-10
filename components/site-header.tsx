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

        <nav className="site-nav" aria-label={t.mainNavLabel}>
          {site.nav.map((item) => {
            const href = localePath(locale, item.href);
            const key = LABELS[item.href];
            return (
              <Link
                key={item.href}
                href={href}
                className="site-nav__link"
                aria-current={isActive(pathname, href) ? 'page' : undefined}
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
