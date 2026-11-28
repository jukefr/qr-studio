import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

import { expect, test } from '@playwright/test';
import type { Download, Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const JSQR_PATH = require.resolve('jsqr/dist/jsQR.js');

const LOGO_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function openStudio(page: Page) {
  await page.goto('/');
  await expect(page.getByTestId('qr-studio')).toHaveAttribute('data-hydrated', 'true');
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible();
}

async function openStyle(page: Page) {
  const details = page.locator('details.qr-style');
  if (!(await details.evaluate((node) => (node as HTMLDetailsElement).open))) {
    await details.locator('summary').click();
  }
}

async function saveDownload(page: Page, name: string): Promise<Download> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name }).click(),
  ]);
  return download;
}

async function setRange(page: Page, selector: string, value: string) {
  await page.locator(selector).evaluate((node, next) => {
    const input = node as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input, next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

async function downloadedPath(download: Download) {
  const file = await download.path();
  if (!file) throw new Error('download has no path');
  return file;
}

async function decodePng(page: Page, file: string) {
  const encoded = (await readFile(file)).toString('base64');

  const injected = await page.evaluate(() => typeof (window as { jsQR?: unknown }).jsQR === 'function');
  if (!injected) await page.addScriptTag({ path: JSQR_PATH });

  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no canvas context');
    context.drawImage(bitmap, 0, 0);
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const decode = (
      window as unknown as {
        jsQR?: (data: Uint8ClampedArray, width: number, height: number) => { data: string } | null;
      }
    ).jsQR;
    if (!decode) throw new Error('jsQR was not injected');
    return decode(image.data, image.width, image.height)?.data ?? null;
  }, encoded);
}

test.describe('qr studio', () => {
  test.beforeEach(async ({ page }) => {
    await openStudio(page);
  });

  test('updates the preview as the payload changes', async ({ page }) => {
    await page.getByLabel('Website address').fill('https://example.com/hello');

    const svg = page.getByTestId('qr-preview').locator('svg');
    await expect(svg).toHaveAttribute('aria-label', /example\.com\/hello/);
    await expect(page.getByTestId('qr-meta')).toContainText('modules');
    await expect(page.getByTestId('qr-meta')).toContainText('EC M');
  });

  test('moves between payload types with the arrow keys', async ({ page }) => {
    const website = page.getByRole('tab', { name: 'Website' });
    await website.focus();
    await page.keyboard.press('ArrowRight');

    const text = page.getByRole('tab', { name: 'Text', exact: true });
    await expect(text).toHaveAttribute('aria-selected', 'true');
    await expect(text).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'Text', exact: true })).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Wi-Fi' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByLabel('Network name (SSID)')).toBeVisible();
  });

  test('downloads a PNG that decodes to the entered URL', async ({ page }) => {
    await page.getByLabel('Website address').fill('https://example.com/hello');
    await expect(page.getByTestId('qr-preview').locator('svg')).toHaveAttribute(
      'aria-label',
      /example\.com\/hello/,
    );

    const download = await saveDownload(page, 'Download PNG');
    expect(download.suggestedFilename()).toMatch(/\.png$/);

    const decoded = await decodePng(page, await downloadedPath(download));
    expect(decoded).toBe('https://example.com/hello');
  });

  test('downloads SVG and copies a PNG to the clipboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByLabel('Website address').fill('https://example.com/svg');

    const download = await saveDownload(page, 'Download SVG');
    expect(download.suggestedFilename()).toMatch(/\.svg$/);
    const svg = await readFile(await downloadedPath(download), 'utf8');
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('<path');
    expect(svg).toContain('viewBox=');

    await page.evaluate(() => {
      const clipboard = navigator.clipboard;
      const original = clipboard.write.bind(clipboard);
      Object.defineProperty(window, '__qrClipboard', { value: null, writable: true });
      Object.defineProperty(clipboard, 'write', {
        configurable: true,
        value: async (items: ClipboardItem[]) => {
          (window as unknown as { __qrClipboard: string[][] }).__qrClipboard = items.map(
            (item) => [...item.types],
          );
          try {
            await original(items);
          } catch {
            // Headless Chromium may refuse the system clipboard. The call is
            // what this test checks, not the OS clipboard contents.
          }
        },
      });
    });

    await page.getByRole('button', { name: 'Copy image' }).click();
    await expect(page.getByTestId('qr-status')).toHaveText('Copied to clipboard.');

    const types = await page.evaluate(
      () => (window as unknown as { __qrClipboard: string[][] | null }).__qrClipboard,
    );
    expect(types).toEqual([['image/png']]);
  });

  test('adds a logo, switches to error correction H and still exports', async ({ page }) => {
    await page.getByLabel('Website address').fill('https://example.com/logo');
    await openStyle(page);

    await page.locator('#logo-file').setInputFiles({
      name: 'logo.png',
      mimeType: 'image/png',
      buffer: LOGO_PNG,
    });

    await expect(page.getByTestId('logo-name')).toHaveText('logo.png');
    await expect(page.getByTestId('qr-meta')).toContainText('EC H');

    const download = await saveDownload(page, 'Download PNG');
    const decoded = await decodePng(page, await downloadedPath(download));
    expect(decoded).toBe('https://example.com/logo');
  });

  test('warns when the quiet zone is too small', async ({ page }) => {
    await openStyle(page);
    await setRange(page, '#margin', '0');

    await expect(page.getByTestId('qr-checks')).toContainText(/quiet zone/i);
    await expect(page.getByTestId('qr-checks').locator('[data-level="error"]')).toHaveCount(1);
  });

  test('reload keeps the style preferences and forgets the payload', async ({ page }) => {
    await page.getByRole('tab', { name: 'Text', exact: true }).click();
    await page.getByRole('textbox', { name: 'Text', exact: true }).fill('private coupon code');
    await openStyle(page);
    await page.getByLabel('Module shape').selectOption('Dots');
    await page.getByLabel('Gradient code').check();
    await setRange(page, '#margin', '6');

    const stored = await page.evaluate(() => localStorage.getItem('qrstudiostyle.v1'));
    expect(stored).not.toBeNull();
    expect(stored).not.toContain('private coupon code');

    await page.reload();
    await openStudio(page);

    await expect(page.getByRole('tab', { name: 'Website' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await page.getByRole('tab', { name: 'Text', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Text', exact: true })).toHaveValue('');

    await openStyle(page);
    await expect(page.getByLabel('Module shape')).toHaveValue('dots');
    await expect(page.getByLabel('Gradient code')).toBeChecked();
    await expect(page.locator('#margin')).toHaveValue('6');
  });

  test('works offline and makes no requests while editing or exporting', async ({
    page,
    context,
  }) => {
    // Let the router finish its own link prefetches before we start counting.
    await page.waitForLoadState('networkidle');
    // Inject the decoder before the network goes away.
    await page.addScriptTag({ path: JSQR_PATH });

    const requests: string[] = [];
    page.on('request', (request) => {
      if (request.url().startsWith('http')) requests.push(request.url());
    });

    await context.setOffline(true);

    await page.getByLabel('Website address').fill('https://example.com/offline');
    await openStyle(page);
    await page.locator('#logo-file').setInputFiles({
      name: 'offline-logo.png',
      mimeType: 'image/png',
      buffer: LOGO_PNG,
    });
    await expect(page.getByTestId('qr-meta')).toContainText('EC H');

    const download = await saveDownload(page, 'Download PNG');
    const decoded = await decodePng(page, await downloadedPath(download));
    expect(decoded).toBe('https://example.com/offline');
    expect(requests).toEqual([]);
  });
});
