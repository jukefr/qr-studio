import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { site } from '../site.config';
import { guides, guideBySlug, formatDate } from './guides';
import sitemap from '../app/sitemap';
import robots from '../app/robots';

const ROOT = path.resolve(import.meta.dirname, '..');

/** Guides that ship with QR Studio. The bootstrap guides must not return. */
const CURRENT_SLUGS = [
  'qr-code-for-a-link',
  'wifi-qr-code',
  'qr-code-with-a-logo',
  'print-a-qr-code',
];

const RETIRED_SLUGS = ['add-a-page', 'deploy-to-a-vps', 'turn-on-adsense'];

/** Map a public href to the file that should render it. */
function routeFile(href: string) {
  if (href === '/') return path.join(ROOT, 'app/page.tsx');
  return path.join(ROOT, 'app', href.replace(/^\//, ''), 'page.tsx');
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

  test('every guide has a page file', () => {
    for (const guide of guides) {
      expect(existsSync(routeFile(`/guides/${guide.slug}`)), `missing page for ${guide.slug}`).toBe(true);
    }
  });

  test('retired guide routes and registry entries are gone', () => {
    for (const slug of RETIRED_SLUGS) {
      expect(guideBySlug(slug)).toBeUndefined();
      expect(existsSync(routeFile(`/guides/${slug}`)), `retired page ${slug} still exists`).toBe(
        false,
      );
    }
  });

  test('every guide has a usable title and description', () => {
    for (const guide of guides) {
      expect(guide.title.length).toBeGreaterThan(10);
      expect(guide.description.length).toBeGreaterThanOrEqual(80);
      expect(guide.description.length).toBeLessThanOrEqual(180);
    }
  });

  test('every guide has a sane read time and date', () => {
    for (const guide of guides) {
      expect(guide.minutes).toBeGreaterThan(0);
      expect(guide.minutes).toBeLessThan(60);
      expect(Number.isNaN(new Date(`${guide.date}T00:00:00Z`).getTime())).toBe(false);
    }
  });

  test('guideBySlug finds an entry and returns undefined otherwise', () => {
    expect(guideBySlug(guides[0].slug)?.title).toBe(guides[0].title);
    expect(guideBySlug('does-not-exist')).toBeUndefined();
  });

  test('formatDate is stable and readable', () => {
    expect(formatDate('2026-11-28')).toBe('28 November 2026');
  });
});

describe('navigation', () => {
  const hrefs = [
    ...site.nav.map((item) => item.href),
    ...site.footer.product.map((item) => item.href),
    ...site.footer.legal.map((item) => item.href),
  ];

  test('every nav and footer link has a route file', () => {
    for (const href of new Set(hrefs)) {
      expect(existsSync(routeFile(href)), `missing route for ${href}`).toBe(true);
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

  test('contains every static page', () => {
    for (const href of ['/', '/guides', '/faq', '/about', '/contact', '/privacy', '/terms']) {
      expect(urls).toContain(new URL(href, site.domain).toString());
    }
  });

  test('contains every current guide', () => {
    for (const guide of guides) {
      expect(urls).toContain(new URL(`/guides/${guide.slug}`, site.domain).toString());
    }
  });

  test('lists at least ten current pages', () => {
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
