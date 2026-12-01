import { expect, test } from '@playwright/test';
import { createRequire } from 'node:module';

import { site } from '../site.config';
import { LOCALES } from '../lib/i18n/locales';

// Playwright's transform refuses a bare JSON import without an import attribute,
// so the catalogues are loaded the way tool.e2e.ts loads its helpers.
const require = createRequire(import.meta.url);
const de = require('../messages/de.json') as typeof import('../messages/en.json');
const ar = require('../messages/ar.json') as typeof import('../messages/en.json');

const RETIRED = ['add-a-page', 'deploy-to-a-vps', 'turn-on-adsense'];

test.describe('site shell', () => {
  test('home renders the hero and navigation', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('QR codes');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeVisible();
    await expect(page.locator(`footer a[href="${site.social.kofi}"]`)).toBeVisible();
  });

  test('navigation goes from the tool to a QR guide and back', async ({ page }) => {
    await page.goto('/');

    await page.locator('a[href="/guides/qr-code-for-a-link"]').first().click();
    await expect(page).toHaveURL(/\/guides\/qr-code-for-a-link$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/QR code for a link/i);

    await page.getByRole('link', { name: 'All guides' }).click();
    await expect(page).toHaveURL(/\/guides$/);
  });

  test('the guide index links every current guide', async ({ page }) => {
    await page.goto('/guides');

    for (const slug of ['qr-code-for-a-link', 'wifi-qr-code', 'qr-code-with-a-logo', 'print-a-qr-code']) {
      await expect(page.locator(`a[href="/guides/${slug}"]`)).toBeVisible();
    }
  });

  test('page metadata is complete', async ({ page }) => {
    await page.goto('/guides/wifi-qr-code');

    const title = await page.title();
    expect(title.length).toBeGreaterThan(15);
    expect(title).toContain('Wi-Fi');

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThan(60);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe(new URL('/guides/wifi-qr-code', site.domain).toString());

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toContain('/og?title=');

    const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
    expect(ogType).toBe('article');
  });

  test('sitemap and robots respond', async ({ page, request }) => {
    void page;
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain('<urlset');

    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain('Sitemap:');
  });

  test('retired pages and the style guide return 404', async ({ page }) => {
    for (const route of ['/styleguide', ...RETIRED.map((slug) => `/guides/${slug}`)]) {
      const response = await page.goto(route);
      expect(response?.status(), `${route} should be gone`).toBe(404);
    }
  });

  test('retired urls are absent from navigation, sitemap and robots', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page.locator('a[href]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? ''),
    );

    const sitemap = await (await request.get('/sitemap.xml')).text();
    const robots = await (await request.get('/robots.txt')).text();

    for (const route of ['/styleguide', ...RETIRED.map((slug) => `/guides/${slug}`)]) {
      expect(hrefs).not.toContain(route);
      expect(sitemap).not.toContain(route);
      expect(robots).not.toContain(route);
    }
  });

  test('the sitemap lists at least ten current pages', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(urls.length).toBeGreaterThanOrEqual(10);
  });

  test('no starter branding is rendered or indexed', async ({ page }) => {
    const branding = /grindset-web-bootstrap|website-template|groundwork|starter template/i;

    for (const route of ['/', '/faq', '/about', '/guides']) {
      await page.goto(route);
      expect(await page.title()).not.toMatch(branding);
      expect(await page.locator('body').innerText()).not.toMatch(branding);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description ?? '').not.toMatch(branding);
    }
  });

  test('unknown routes return 404', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('not here');
  });

  test('ads stay off until configured', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Advertising cookies' })).toHaveCount(0);
  });

  test('the skip link is the first tab stop', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
  });

  test('the faq answers a QR question', async ({ page }) => {
    await page.goto('/faq');

    const question = page.locator('details').filter({ hasText: 'Wi-Fi password' }).first();
    await question.locator('summary').click();
    await expect(question.locator('p')).toContainText(/read the password/i);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('QR Studio typography is IBM Plex Sans and JetBrains Mono', async ({ page }) => {
    const normalize = (value: string) =>
      value.replace(/["'\\]/g, '').replace(/[\s_-]+/g, '').toLowerCase();

    const familyOf = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((element) => getComputedStyle(element).fontFamily);

    await page.goto('/');
    await expect(page.getByTestId('qr-studio')).toHaveAttribute('data-hydrated', 'true');
    await page.evaluate(() => document.fonts.ready.then(() => true));

    const loadedFamilies = await page.evaluate(() =>
      Array.from(document.fonts, (face) => face.family),
    );
    const fontSet = normalize(loadedFamilies.join(' '));

    expect(fontSet).toContain('ibmplexsans');
    expect(fontSet).toContain('jetbrainsmono');
    expect(fontSet).not.toContain('instrumentserif');

    for (const route of ['/', '/guides/wifi-qr-code', '/privacy']) {
      await page.goto(route);
      expect(normalize(await familyOf('h1')), `${route} h1`).toContain('ibmplexsans');
      expect(normalize(await familyOf('body')), `${route} body`).toContain('ibmplexsans');
    }

    await page.goto('/');
    expect(normalize(await familyOf('.qr-panel .label'))).toContain('jetbrainsmono');

    await page.goto('/guides/qr-code-for-a-link');
    expect(normalize(await familyOf('.prose code'))).toContain('jetbrainsmono');
  });

  test('the page logs no errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
});

test.describe('internationalisation', () => {
  test('the English home page declares its language and canonical URL', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical && new URL(canonical).toString()).toBe(new URL('/', site.domain).toString());
  });

  test('every locale is advertised with an hreflang link', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LOCALES.length + 1);
    for (const locale of LOCALES) {
      await expect(
        page.locator(`link[rel="alternate"][hreflang="${locale}"]`),
        `missing hreflang for ${locale}`,
      ).toHaveCount(1);
    }
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  });

  test('the switcher goes from English to German and the tool still runs', async ({ page }) => {
    await page.goto('/');

    const switcher = page.getByRole('navigation', { name: 'Language' });
    await expect(switcher).toBeVisible();
    await switcher.getByRole('link', { name: 'Deutsch' }).click();

    await expect(page).toHaveURL(/\/de$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.getByTestId('qr-studio')).toHaveAttribute('data-hydrated', 'true');
    // The tool is translated, not just the page around it: the button carries
    // German, read from the message file rather than hard-coded here.
    await expect(page.getByRole('button', { name: de.tool.preview.downloadPng })).toBeVisible();
    // The switcher's own label is translated too, so it is looked up again.
    await expect(
      page
        .getByRole('navigation', { name: de.common.languageLabel })
        .getByRole('link', { name: 'Deutsch' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('the switcher keeps the reader on the same page', async ({ page }) => {
    await page.goto('/guides/wifi-qr-code');

    await page
      .getByRole('navigation', { name: 'Language' })
      .getByRole('link', { name: 'Français' })
      .click();

    await expect(page).toHaveURL(/\/fr\/guides\/wifi-qr-code$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('Arabic renders right to left without overflow', async ({ page }) => {
    await page.goto('/ar');

    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByTestId('qr-studio')).toHaveAttribute('data-hydrated', 'true');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('translated pages keep the accessibility basics', async ({ page }) => {
    for (const [route, messages] of [
      ['/de', de],
      ['/ar', ar],
    ] as const) {
      await page.goto(route);

      // One h1, a labelled main landmark and a labelled language switcher. The
      // tool's form controls keep their labels and their focus order.
      await expect(page.locator('h1'), `${route} h1 count`).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(
        page.getByRole('navigation', { name: messages.common.languageLabel }),
      ).toBeVisible();

      const unnamed = await page.locator('a[href]').evaluateAll((nodes) =>
        nodes
          .filter((node) => {
            const el = node as HTMLElement;
            if (el.getAttribute('aria-hidden') === 'true') return false;
            return (el.innerText.trim() || el.getAttribute('aria-label') || '').length === 0;
          })
          .map((node) => (node as HTMLElement).outerHTML.slice(0, 80)),
      );
      expect(unnamed, `${route} links without an accessible name`).toEqual([]);

      const unlabelled = await page
        // A `hidden` input (the logo picker behind its button) is not exposed
        // to assistive tech at all, so it is not a labelling failure.
        .locator('input:not([type="hidden"]):not([hidden]), textarea, select')
        .evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const el = node as HTMLElement;
              const id = el.getAttribute('id');
              const hasLabel =
                (id && document.querySelector(`label[for="${id}"]`)) ||
                el.closest('label') ||
                el.getAttribute('aria-label') ||
                el.getAttribute('aria-labelledby');
              return !hasLabel;
            })
            .map((node) => (node as HTMLElement).outerHTML.slice(0, 80)),
        );
      expect(unlabelled, `${route} form fields without a label`).toEqual([]);
    }
  });
});
