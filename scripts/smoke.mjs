#!/usr/bin/env node
/**
 * Post-build smoke test. Starts the production server on a spare port, checks
 * every URL in the sitemap plus the special routes, then stops the server.
 *
 *   bun run build
 *   bun run smoke
 */

import { spawn } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PORT = Number(process.env.SMOKE_PORT ?? 4310);
const BASE = `http://127.0.0.1:${PORT}`;

const failures = [];
const checks = [];

function pass(name) {
  checks.push(`  ok   ${name}`);
}

function fail(name, detail) {
  failures.push(`  FAIL ${name}\n       ${detail}`);
}

function assert(name, condition, detail) {
  if (condition) pass(name);
  else fail(name, detail);
}

async function waitForServer(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(`${BASE}/robots.txt`);
      if (response.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error('server did not start within 30 seconds');
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

async function checkPage(route) {
  const response = await fetch(`${BASE}${route}`, { redirect: 'follow' });
  const html = await response.text();

  assert(`${route} returns 200`, response.status === 200, `status ${response.status}`);
  assert(`${route} has a title`, /<title>[^<]{8,}<\/title>/.test(html), 'missing or short <title>');
  // A description has to be long enough to be worth reading. Dense scripts say more per character,
  // so a Chinese snippet reaches the same length in far fewer of them: 30 characters for a spaced
  // script, or 60 bytes of UTF-8 for one that is not.
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  assert(
    `${route} has a meta description`,
    description.length >= 30 || Buffer.byteLength(description, 'utf8') >= 60,
    'missing or short description',
  );
  assert(
    `${route} has a canonical url`,
    /<link rel="canonical" href="https?:\/\/[^"]+"/.test(html),
    'missing canonical link',
  );
  // {{ is legitimate inside a code sample (think style={{...}}), so strip
  // scripts and code blocks before looking for unrendered template markers.
  const withoutCode = html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<pre[\s\S]*?<\/pre>/g, '')
    .replace(/<code[\s\S]*?<\/code>/g, '');
  assert(`${route} has no placeholders`, !withoutCode.includes('{{'), 'found {{ in output');
  assert(
    `${route} has text content`,
    stripTags(html.replace(/<script[\s\S]*?<\/script>/g, '')).trim().length > 400,
    'page looks empty',
  );
}

const server = spawn('bun', ['run', 'start'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT), NODE_ENV: 'production' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverLog = '';
server.stdout.on('data', (chunk) => {
  serverLog += chunk.toString();
});
server.stderr.on('data', (chunk) => {
  serverLog += chunk.toString();
});

try {
  await waitForServer();

  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );

  assert('sitemap lists at least 10 urls', routes.length >= 10, `found ${routes.length}`);

  for (const route of routes) {
    await checkPage(route);
  }

  const retired = [
    '/styleguide',
    '/guides/add-a-page',
    '/guides/deploy-to-a-vps',
    '/guides/turn-on-adsense',
  ];

  for (const route of retired) {
    const response = await fetch(`${BASE}${route}`);
    assert(`${route} returns 404`, response.status === 404, `status ${response.status}`);
    assert(
      `sitemap excludes ${route}`,
      !routes.includes(route),
      `${route} is still in the sitemap`,
    );
  }

  const robots = await (await fetch(`${BASE}/robots.txt`)).text();
  assert('robots points at the sitemap', robots.includes('Sitemap:'), 'no Sitemap line');
  assert('robots does not block the style guide', !robots.includes('/styleguide'), 'stale crawl rule');

  const home = await (await fetch(`${BASE}/`)).text();
  for (const route of retired) {
    assert(`home page does not link to ${route}`, !home.includes(`href="${route}"`), 'stale nav link');
  }
  assert('home page has JSON-LD', home.includes('application/ld+json'), 'no JSON-LD script');
  assert(
    'home page has no starter branding',
    !/grindset-web-bootstrap|website-template|groundwork|starter template/i.test(stripTags(home)),
    'bootstrap copy is still rendered',
  );

  const og = await fetch(`${BASE}/og?title=Smoke%20test`);
  assert('og image renders', og.ok && og.headers.get('content-type')?.includes('image/png'),
    `status ${og.status}, type ${og.headers.get('content-type')}`);

  const missing = await fetch(`${BASE}/this-route-does-not-exist`);
  assert('unknown route returns 404', missing.status === 404, `status ${missing.status}`);
} catch (error) {
  fail('smoke run', error.message);
} finally {
  server.kill('SIGTERM');
}

console.log([...checks, ...failures].join('\n'));
if (failures.length) {
  console.error(`\n${checks.length} passed, ${failures.length} failed`);
  if (serverLog.trim()) console.error(`\nserver log:\n${serverLog.trim()}`);
  process.exit(1);
}

console.log(`\n${checks.length} checks, 0 failed`);
process.exit(0);
