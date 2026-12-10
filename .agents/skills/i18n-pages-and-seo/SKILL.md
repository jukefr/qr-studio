---
name: i18n-pages-and-seo
description: "Add or edit localized pages, guides, FAQs, metadata, and translations across QR Studio's 12 locales (`messages/*.json`, `app/(en)/`, `app/[locale]/`, `components/pages/`, `lib/guides.ts`, `lib/seo.ts`, `lib/i18n/`). Use whenever adding a route or guide, editing copy, updating translations, or checking SEO and RTL rules in `apps/qr-studio`."
---

# QR Studio Pages, i18n & SEO Workflow

QR Studio serves 12 translated locales (`en zh hi es ar fr bn pt id ur ru de`) with English unprefixed at `/` and every other locale under `/<code>`.

## Architecture & Sync Contracts
- **Two route trees, one body:** Each page has thin route files under [app](../../../app) (`(en)` and `[locale]` groups) rendering one shared body component in [components/pages](../../../components/pages) receiving `{ locale, t }`. Server components by default; `'use client'` stays limited to interactive islands ([components/qr-studio.tsx](../../../components/qr-studio.tsx), [components/site-header.tsx](../../../components/site-header.tsx), [components/language-switcher.tsx](../../../components/language-switcher.tsx), [components/ads.tsx](../../../components/ads.tsx)).
- **Single string source:** Put every user-visible string (chrome, guides, FAQ, consent dialog, and `tool` UI) in [messages/en.json](../../../messages/en.json) and keep all 11 sibling files in `messages/` matching key-for-key. Prose renders via `<Markdown text locale />` without injecting raw HTML.
- **Do not translate protocol syntax:** Payload builders (`WIFI:T:...`, vCard, `mailto:`, byte-packing rules in [lib/qr/payloads.ts](../../../lib/qr/payloads.ts)) are protocol syntax, never localized strings.
- **Keep `locales.ts` portable:** [lib/i18n/locales.ts](../../../lib/i18n/locales.ts) stays identical to `templates/website` — do not fork it here.
- **RTL & fonts:** Arabic (`ar`) and Urdu (`ur`) are RTL. Use CSS logical properties (`margin-inline-start`, `padding-inline`, `text-align: start`, `border-inline-start`). Never mirror the QR canvas or flip colors. Let `--font-sans` fall through to system fonts for non-Latin scripts.

## Adding a Page or Guide
1. Add guide slug, read time, and date in [lib/guides.ts](../../../lib/guides.ts); put title, description, and markdown body under `guides.items.<slug>` in [messages/en.json](../../../messages/en.json) and all translated catalogs.
2. Run user-facing prose through the global `humanizer` skill, verify every QR claim matches [lib/qr](../../../lib/qr) and [components/qr-studio.tsx](../../../components/qr-studio.tsx), and run `bun run copy-lint`.
3. Build every page's metadata with `pageMetadata({ title, description, path, locale })` from [lib/seo.ts](../../../lib/seo.ts) (one `<h1>`, 50-60 char title, 120-160 char description, canonical, full `alternates.languages`, `/og?title=...`).
4. Build every internal link with `localePath(locale, path)` (never hand-concatenate prefixes). Register new top-level routes in [app/sitemap.ts](../../../app/sitemap.ts).
5. Keep FAQ JSON-LD and visible FAQ sourced from the same array. Never reintroduce `/styleguide`, `/guides/add-a-page`, `/guides/deploy-to-a-vps`, or `/guides/turn-on-adsense`.
6. Follow the locked Furrow system in [DESIGN.md](../../../DESIGN.md) ([styles/tokens.css](../../../styles/tokens.css), tangerine `--color-accent` fill with `--color-accent-ink`, never tangerine as text color) and keep the generator above the fold.

## Verification
```bash
bun run i18n:check
bun run copy-lint
bun run verify
```
Confirm zero missing/extra/English-copied keys, zero retired URLs in sitemap/routes, and green desktop + mobile Playwright E2E.
