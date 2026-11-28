# Grindset Web Bootstrap

A starting point for small, ad-supported web apps. **Bun + Next.js + Bulma + TypeScript**, one set
of design tokens, SEO and AdSense wiring, and a deploy script for a plain VPS.

No Tailwind, no component library, no CMS. The design is a small editorial system: serif headlines,
sans body, mono labels, hairline borders and one accent colour per site.

![The template home page](docs/landing.png)

The demo content is about the template itself. When you copy it, run the init script and replace the
home page with the real product.

## What is included

- **Next.js 16 App Router**, TypeScript, server components by default.
- **Bulma 1.0.4** for forms, columns and a reset, bridged to the design tokens.
- **Two themes** (dark and warm paper) from the same token file.
- **Fonts self-hosted** through `next/font`: Instrument Serif, IBM Plex Sans, JetBrains Mono.
- **SEO defaults**: canonical URLs, Open Graph, generated OG images, sitemap, robots, JSON-LD.
- **AdSense**: consent gate, two slots, `ads.txt` placeholder, off by default.
- **Pages**: home, guides index, three guides, FAQ, about, contact, privacy, terms, style guide, 404.
- **Deploy**: `scripts/deploy.sh` for rsync + systemd + Caddy, with health check and rollback.
- **Tests**: Bun unit tests (19) and Playwright e2e (26, desktop + mobile), plus a 66-check smoke test.
- **Gates**: `typecheck`, `copy-lint`, `bun test`, `build`, `smoke`, `test:e2e`, all behind `bun run verify`.

## Quick start

Requires [Bun](https://bun.sh) 1.2 or newer.

```bash
bun install
bun run dev
```

Open <http://localhost:3000>.

To start a real site from the template:

```bash
git clone <this repo> ~/Projects/my-site
cd ~/Projects/my-site
rm -rf .git && git init
bun install
bun run init --name "My Site" --domain my-site.example --email hi@my-site.example
bun run dev
```

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Development server on :3000 |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run typecheck` | `tsc --noEmit` |
| `bun test` | Bun unit tests for `lib/` and config invariants |
| `bun run test:e2e` | Playwright against the production build, desktop + mobile |
| `bun run test:e2e:ui` | Playwright UI mode (local) |
| `bun run verify` | Typecheck, copy-lint, unit, build, smoke, e2e |
| `bun run copy-lint` | Flags stock AI phrases and em dashes in user-facing copy |
| `bun run smoke` | Starts the build and checks sitemap, metadata, 404, robots, OG |
| `bun run init` | Renames site config and package for a new project |
| `bun run deploy` | Builds and releases to the VPS (see `AGENTS.md` §8) |

## Structure

```
app/                 routes, metadata, sitemap, robots, OG image
components/          header, footer, hero, article, ad slot, JSON-LD
lib/                 seo.ts, guides.ts, colocated *.test.ts
e2e/                 Playwright specs (*.e2e.ts)
styles/              tokens.css, bulma-theme.css, app.css
site.config.ts       name, domain, nav, footer, ads, analytics
scripts/             init, deploy, smoke, copy-lint
deploy/              Caddyfile and systemd examples
docs/                this README's screenshot
```

## Theming

Change the accent for a new site in two places:

1. `styles/tokens.css`: `--c-accent`, `--c-accent-ink`, `--c-accent-soft`, `--c-accent-line` in
   both theme blocks.
2. `styles/bulma-theme.css`: the `--bulma-link-*` and `--bulma-primary-*` HSL values.

Then open `/styleguide` and check buttons, links, focus rings and the code chips in both themes.

What stays the same across sites: type pairing, spacing, border widths, radii, header and footer
structure, form behaviour. See `DESIGN.md`.

## Content

Guides are TSX pages under `app/guides/<slug>/page.tsx`. Add the metadata entry to `lib/guides.ts`
and the sitemap, home page list and guides index update automatically. The `Article` component
provides the back link, title block and prose width.

The `copy-lint` gate runs in CI. It is deliberately blunt: it flags the phrases that make copy read
like a model wrote it, plus em dashes and curly quotes. Add `// copy-ok` to a line only when the word
is required by the subject.

## Tests

Tests come first. The short version:

- **Bun** for pure logic and invariants: metadata builders, slugs, sitemap contents, nav routes.
- **Playwright** for the user-visible contract: routes render, navigation works, metadata is
  complete, tools work after hydration, ads stay off, no console errors, no mobile overflow.

Playwright runs against a production build on port 3210, twice: desktop Chrome and Pixel 7. The
`*.e2e.ts` suffix keeps the specs out of `bun test`.

```bash
bun test
bun run test:e2e
bun run verify
```

The full rules, including what not to test, are in `AGENTS.md` §9.

## Ads

Ads are off until `site.config.ts` has `ads.enabled: true` and the AdSense client and slot ids are
set. The `AdSlot` component renders nothing while they are off, so there is no reserved empty space.

Set in production:

```
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-...
NEXT_PUBLIC_ADSENSE_SLOT_INLINE=...
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=...
```

Then rebuild. `NEXT_PUBLIC_*` values are compiled into the bundle. Consent is handled in
`components/ads.tsx`; declining prevents the script from loading.

## Deploy

The script assumes a VPS with Caddy, a `deploy` user and Bun installed. Full setup is in
`AGENTS.md` §8 and `/guides/deploy-to-a-vps`.

```bash
export DEPLOY_HOST=deploy@203.0.113.10
export DEPLOY_PATH=/srv/my-site
export SERVICE_NAME=my-site

./scripts/deploy.sh
```

It builds with `BUILD_STANDALONE=1`, uploads a timestamped release, switches the `current` symlink,
restarts the systemd unit and rolls back if the health check fails.

For Vercel, remove the `BUILD_STANDALONE` branch from `next.config.ts` and connect the repo.

## Docs

- `AGENTS.md`: workflow, GitHub, SEO, AdSense, VPS deploys, testing gates.
- `DESIGN.md`: tokens, type scale, components, page recipes, anti-generic checklist.
- `/styleguide`: the same components rendered in the browser.

## Licence

MIT. The design system and code are yours to modify. Fonts are licensed through Google Fonts.
