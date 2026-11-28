import type { Metadata } from 'next';
import { site } from '@/site.config';
import {
  DEFAULT_LOCALE,
  languageAlternates,
  localeInfo,
  localePath,
  type Locale,
} from './i18n/locales';
import { availableLocales } from './i18n/messages';

type PageMeta = {
  title: string;
  description: string;
  /** Absolute path, e.g. "/guides/wifi-qr-code". Used for the canonical URL. */
  path: string;
  /** The language this copy was rendered in. Defaults to English. */
  locale?: Locale;
  /** Set to true for pages that must not be indexed. */
  noindex?: boolean;
  type?: 'website' | 'article';
};

/**
 * Builds a complete Metadata object: canonical URL, hreflang alternates, Open
 * Graph, Twitter card and a generated image at /og?title=...
 *
 * `path` is always the unlocalised path. This function adds the locale prefix
 * for the canonical URL, so a caller never has to remember which language it is
 * rendering.
 */
export function pageMetadata({
  title,
  description,
  path,
  locale = DEFAULT_LOCALE,
  noindex,
  type = 'website',
}: PageMeta): Metadata {
  const url = new URL(localePath(locale, path), site.domain).toString();
  const ogImage = `${site.domain}/og?title=${encodeURIComponent(title)}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path, site.domain, availableLocales()),
    },
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: localeInfo(locale).ogLocale,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

/** Article structured data for a guide. One shape for every guide page. */
export function guideJsonLd(input: {
  title: string;
  description: string;
  path: string;
  date: string;
  locale?: Locale;
}): Record<string, unknown> {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const url = new URL(localePath(locale, input.path), site.domain).toString();
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    datePublished: input.date,
    dateModified: input.date,
    inLanguage: locale,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: `${site.domain}/og?title=${encodeURIComponent(input.title)}`,
    author: { '@type': 'Organization', name: site.author, url: site.domain },
    publisher: {
      '@type': 'Organization',
      name: site.author,
      url: site.domain,
      logo: { '@type': 'ImageObject', url: `${site.domain}/icon.svg` },
    },
  };
}
