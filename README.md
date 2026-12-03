# QR Studio

[![Live](https://img.shields.io/badge/Live-qr.juke.fr-2EA44F?style=flat-square)](https://qr.juke.fr)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License](https://img.shields.io/badge/license-AGPL--3.0-blue?style=flat-square)](https://github.com/jukefr/qr-studio/blob/main/LICENSE)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white)](https://ko-fi.com/cmoswipe)

A QR code generator that runs entirely in the browser. Links, plain text, Wi-Fi networks, contact
cards, email, SMS, phone numbers, map coordinates and calendar events. Style the code, add a logo,
check that it will scan, then download PNG or SVG.

Built with **Bun + Next.js + Bulma + TypeScript**. No accounts, no uploads, no redirect
service.

Live at <https://qr.juke.fr>. Source at <https://github.com/jukefr/qr-studio>. Support on
[Ko-fi](https://ko-fi.com/cmoswipe).

## What it does

- **Nine payload types** with real fields, so the escaping is handled for you.
- **Style controls**: module and corner shape, solid or gradient colours, quiet zone, presets.
- **Logo support**: PNG, JPEG, SVG or WebP up to 4 MB. Error correction rises to H automatically.
- **Checks before export**: contrast (both gradient stops), quiet zone, logo coverage and pixels per
  module, computed from the same numbers the renderer uses.
- **Exports**: PNG from 512 to 4096 pixels, SVG, or a PNG copied to the clipboard. No watermark.
- **Nothing leaves the page**: the matrix, preview, checks and files are all produced locally.

There is no GitHub Actions or hosted CI. Checks run locally.

## Run it

Requires [Bun](https://bun.sh) 1.2 or newer.

```bash
bun install
bun run dev
```

Open <http://localhost:3000>. The generator works offline after the page has loaded.

## Pages

```
/                       generator and a short explanation
/guides                 four guides on links, Wi-Fi, logos and print
/guides/qr-code-for-a-link
/guides/wifi-qr-code
/guides/qr-code-with-a-logo
/guides/print-a-qr-code
/faq                    expiry, privacy, Wi-Fi passwords, print files
/about                  what the tool stores and who makes it
/contact                one email address
/privacy                browser storage, logo handling, advertising
/terms                  short terms, ownership, acceptable use
```

Guide metadata lives in `lib/guides.ts`. The index, home page list and sitemap read from that array.

## How the generator is built

```
components/qr-studio.tsx   form, style panel, export buttons
lib/qr/payloads.ts         one builder per payload type
lib/qr/matrix.ts           QR matrix and error correction
lib/qr/scene.ts            layout, logo, quiet zone
lib/qr/render.ts           SVG and canvas output
lib/qr/checks.ts           contrast, coverage, density warnings
lib/qr/vendor/             qrcode-generator 2.0.4
```

Style preferences are stored in `localStorage` under `qrstudiostyle.v1`. Payload values and logo
files are not stored. The privacy page describes the exact split.

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Development server on :3000 |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run typecheck` | `tsc --noEmit` |
| `bun test` | Unit tests for `lib/`, including the guide registry |
| `bun run test:e2e` | Playwright against the production build, desktop + mobile |
| `bun run test:e2e:ui` | Playwright UI mode (local) |
| `bun run copy-lint` | Flags stock AI phrases and em dashes in user-facing copy |
| `bun run smoke` | Starts the build and checks sitemap, metadata, 404, robots, OG |
| `bun run verify` | Typecheck, copy-lint, unit, build, smoke, e2e |

The e2e suite decodes an exported PNG with jsQR, checks the runtime makes no network requests while
editing or exporting, and covers the mobile viewport.

## Tests

- **Bun** for pure logic: payload escaping, matrix and check invariants, metadata builders, guide
  slugs, sitemap contents, navigation routes.
- **Playwright** for the user-visible contract: routes render, navigation works, retired URLs return
  404, the tool works after hydration, exports decode, ads stay off, no console errors.

Playwright runs against a production build on port 3210, twice: desktop Chrome and Pixel 7.

## Advertising

Ads are off. `site.config.ts` has `ads.enabled: false`, so no AdSense script loads and the consent
dialog stays hidden. When they are enabled, the client and slot ids come from:

```
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-...
NEXT_PUBLIC_ADSENSE_SLOT_INLINE=...
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=...
```

Declining consent prevents the script from loading. Replace the placeholder in `public/ads.txt`
after approval.

## Deploy

`scripts/deploy.sh` builds with `BUILD_STANDALONE=1`, uploads a timestamped release to a VPS, switches
the `current` symlink, restarts the systemd unit and rolls back if the health check fails. Server
setup is in `AGENTS.md`. Deployment is a human action; do not run it from a feature branch.

## Origin

The site began from a shared web starting point and kept its type,
tokens and layout conventions. The product, copy, guides and tests are QR Studio's own.

## Licence

AGPL-3.0-or-later for the site code. Bundled QR code:

- qrcode-generator 2.0.4, Copyright (c) 2009 Kazuhiko Arase, MIT. See
  `lib/qr/vendor/qrcode.LICENSE`.
- Matrix and render adaptations from kateqr, Copyright (c) 2026 juke, MIT. See
  `lib/qr/kateqr.LICENSE`.

Fonts are IBM Plex Sans and JetBrains Mono, served from this domain through the framework's font
pipeline.
