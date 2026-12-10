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
    <footer className="site-foot grain grain--on-ink">
      <div className="wrap">
        <div className="site-foot__mast">
          <Link href={localePath(locale, '/')} className="brand site-foot__brand">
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

          <p className="site-foot__headline">{t.footer.tagline}</p>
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
          <a
            href="https://commons.wikimedia.org/wiki/File:Screen_printing_demonstration_at_TEDxUTM.jpg"
            rel="noreferrer"
          >
            Ahmad Ali Karim
          </a>{' '}
          (CC0, Wikimedia Commons).
        </p>
      </div>
    </footer>
  );
}
