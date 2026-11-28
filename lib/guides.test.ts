import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { site } from '../site.config';
import { guides, guideBySlug, type Guide } from './guides';
import en from '../messages/en.json';
import { DEFAULT_LOCALE, LOCALES, localePath } from './i18n/locales';
import { availableLocales } from './i18n/messages';
import sitemap from '../app/sitemap';
import robots from '../app/robots';

const ROOT = path.resolve(import.meta.dirname, '..');

/** Guides that ship with QR Studio. The bootstrap guides must not return. */
const CURRENT_SLUGS: Guide['slug'][] = [
  'qr-code-for-a-link',
  'wifi-qr-code',
  'qr-code-with-a-logo',
  'print-a-qr-code',
];

const RETIRED_SLUGS = ['add-a-page', 'deploy-to-a-vps', 'turn-on-adsense'];

/** Map a public href to the English route file that renders it. */
function routeFile(href: string) {
  if (href === '/') return path.join(ROOT, 'app/(en)/page.tsx');
  return path.join(ROOT, 'app/(en)', href.replace(/^\//, ''), 'page.tsx');
}

function guideCopy(slug: string) {
  return (en.guides.items as Record<string, { title: string; description: string; body: string }>)[
    slug
  ];
}

describe('guides registry', () => {
  test('lists exactly the QR Studio guides', () => {
    expect(guides.map((guide) => guide.slug)).toEqual(CURRENT_SLUGS);
  });

  test('slugs are unique', () => {
    const slugs = guides.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('slugs are url safe', () => {
    for (const guide of guides) {
      expect(guide.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  test('the guide route exists in both route trees', () => {
    expect(existsSync(path.join(ROOT, 'app/(en)/guides/[slug]/page.tsx'))).toBe(true);
    expect(existsSync(path.join(ROOT, 'app/[locale]/guides/[slug]/page.tsx'))).toBe(true);
    expect(routeFile('/guides')).toBe(path.join(ROOT, 'app/(en)/guides/page.tsx'));
    expect(existsSync(routeFile('/guides'))).toBe(true);
  });

  test('retired guide routes and registry entries are gone', () => {
    for (const slug of RETIRED_SLUGS) {
      expect(guideBySlug(slug)).toBeUndefined();
      expect(existsSync(routeFile(`/guides/${slug}`)), `retired page ${slug} still exists`).toBe(
        false,
      );
    }
  });

  test('every guide has a title and a description in messages', () => {
    for (const guide of guides) {
      const copy = guideCopy(guide.slug);
      expect(copy.title.length).toBeGreaterThan(10);
      expect(copy.description.length).toBeGreaterThanOrEqual(80);
      expect(copy.description.length).toBeLessThanOrEqual(180);
    }
  });

  test('every guide has a body and a sane read time and date', () => {
    for (const guide of guides) {
      expect(guideCopy(guide.slug).body.length).toBeGreaterThan(200);
      expect(guide.minutes).toBeGreaterThan(0);
      expect(guide.minutes).toBeLessThan(60);
      expect(Number.isNaN(new Date(`${guide.date}T00:00:00Z`).getTime())).toBe(false);
    }
  });

  test('guideBySlug finds an entry and returns undefined otherwise', () => {
    expect(guideBySlug(guides[0].slug)?.slug).toBe(guides[0].slug);
    expect(guideBySlug('does-not-exist')).toBeUndefined();
  });
});

describe('translations', () => {
  test('every locale has a message entry', () => {
    expect(availableLocales()).toEqual([...LOCALES]);
  });

  test('the default locale is first and unprefixed', () => {
    expect(availableLocales()[0]).toBe(DEFAULT_LOCALE);
  });
});

describe('navigation', () => {
  const hrefs = [
    ...site.nav.map((item) => item.href),
    ...site.footer.product.map((item) => item.href),
    ...site.footer.legal.map((item) => item.href),
  ];

  test('every nav and footer link has a route file in both trees', () => {
    for (const href of new Set(hrefs)) {
      expect(existsSync(routeFile(href)), `missing English route for ${href}`).toBe(true);
      const localized = path.join(ROOT, 'app/[locale]', href.replace(/^\//, ''), 'page.tsx');
      expect(existsSync(localized), `missing localized route for ${href}`).toBe(true);
    }
  });

  test('nav hrefs are root relative', () => {
    for (const item of site.nav) expect(item.href.startsWith('/')).toBe(true);
  });

  test('navigation does not link to the retired guides or the style guide', () => {
    expect(hrefs).not.toContain('/styleguide');
    for (const slug of RETIRED_SLUGS) expect(hrefs).not.toContain(`/guides/${slug}`);
  });
});

describe('sitemap', () => {
  const entries = sitemap();
  const urls = entries.map((entry) => entry.url);
  const staticPaths = ['/', '/guides', '/faq', '/about', '/contact', '/privacy', '/terms'];

  test('contains every static page in every locale', () => {
    for (const locale of availableLocales()) {
      for (const href of staticPaths) {
        expect(urls).toContain(new URL(localePath(locale, href), site.domain).toString());
      }
    }
  });

  test('contains every current guide in every locale', () => {
    for (const locale of availableLocales()) {
      for (const guide of guides) {
        const href = localePath(locale, `/guides/${guide.slug}`);
        expect(urls).toContain(new URL(href, site.domain).toString());
      }
    }
  });

  test('every entry carries the full language map', () => {
    for (const entry of entries) {
      const languages = entry.alternates?.languages;
      expect(languages).toBeDefined();
      expect(Object.keys(languages ?? {}).sort()).toEqual(
        [...availableLocales(), 'x-default'].sort(),
      );
    }
  });

  test('lists more than ten current pages', () => {
    expect(urls.length).toBeGreaterThanOrEqual(10);
  });

  test('contains no retired guide or style guide urls', () => {
    expect(urls.some((url) => url.includes('/styleguide'))).toBe(false);
    for (const slug of RETIRED_SLUGS) {
      expect(urls.some((url) => url.endsWith(`/guides/${slug}`))).toBe(false);
    }
  });

  test('has no duplicate urls', () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe('robots', () => {
  test('points at the sitemap and does not mention retired routes', () => {
    const config = robots();
    expect(config.sitemap).toBe(new URL('/sitemap.xml', site.domain).toString());

    const rules = JSON.stringify(Array.isArray(config.rules) ? config.rules : [config.rules]);
    expect(rules).not.toContain('/styleguide');
    for (const slug of RETIRED_SLUGS) expect(rules).not.toContain(slug);
  });
});
