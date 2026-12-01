import Link from 'next/link';

import { site } from '@/site.config';
import { LanguageSwitcher } from '@/components/language-switcher';
import { localePath, type Locale } from '@/lib/i18n/locales';
import { availableLocales, type Messages } from '@/lib/i18n/messages';

const year = new Date().getFullYear();

/** The config carries hrefs; the words come from the message file. */
const LABELS: Record<string, keyof Messages['common']['nav']> = {
  '/': 'home',
  '/guides': 'guides',
  '/faq': 'faq',
  '/about': 'about',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/contact': 'contact',
};

export function SiteFooter({ locale, t }: { locale: Locale; t: Messages['common'] }) {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="site-foot__statement">
          <p className="site-foot__headline">{t.footer.tagline}</p>

          <Link href={localePath(locale, '/')} className="brand site-foot__brand">
            <svg
              className="brand__mark"
              viewBox="0 0 24 24"
              width="24"
              height="24"
              aria-hidden="true"
            >
              <rect width="24" height="24" rx="4" fill="currentColor" />
              <path
                d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h2.5v2.5H14zM16.5 16.5H19V19h-2.5z"
                fill="var(--color-accent-ink)"
              />
            </svg>
            <span>{site.name}</span>
          </Link>
        </div>

        <div className="site-foot__links">
          <div>
            <h2>{t.footer.product}</h2>
            <ul>
              {site.footer.product.map((item) => (
                <li key={item.href}>
                  <Link href={localePath(locale, item.href)}>
                    {LABELS[item.href] ? t.nav[LABELS[item.href]] : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>{t.footer.site}</h2>
            <ul>
              {site.footer.legal.map((item) => (
                <li key={item.href}>
                  <Link href={localePath(locale, item.href)}>
                    {LABELS[item.href] ? t.nav[LABELS[item.href]] : item.label}
                  </Link>
                </li>
              ))}
              {site.social.github ? (
                <li>
                  <a href={site.social.github} rel="noopener noreferrer">
                    {t.footer.github}
                  </a>
                </li>
              ) : null}
              {site.social.kofi ? (
                <li>
                  <a href={site.social.kofi} rel="noopener noreferrer">
                    {t.footer.kofi}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <LanguageSwitcher
            locale={locale}
            locales={availableLocales()}
            label={t.languageLabel}
          />
        </div>

        <div className="site-foot__bottom">
          <span>
            © {year} {site.name}
          </span>
          <span>{t.footer.builtWith}</span>
        </div>

        <p className="site-foot__credits" data-credits="">
          Photographs:{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Wood_Type_close-up.jpg" rel="noreferrer">
            Adam Lusch
          </a>{' '}
          (CC BY-SA 2.0, Wikimedia Commons).
        </p>
      </div>
    </footer>
  );
}
