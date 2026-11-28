# AGENTS.md

How QR Studio works and what must stay true. Read `README.md` first for the product and the command
list. Visual decisions live in `DESIGN.md`.

QR Studio is a browser-only QR code generator: links, Wi-Fi, contact cards, events and
five more payload types, with style controls, logo support, scannability checks and PNG or SVG
export. The stack is **Bun + Next.js (App Router) + Bulma + TypeScript**. No Tailwind, no component
library, no CMS, no database.

The site started from `templates/website` and keeps that type, token and layout system.
History and copy are QR Studio's own.

---

## 0.1 No GitHub Actions

Never add `.github/workflows`, Dependabot, or any hosted CI. The free account minutes are finite and
all checks run locally with `bun run verify`.

## 1. Non-negotiables

- **The generator runs in the browser.** Matrix, preview, checks and export are local. Never add an
  upload, a server render of user data, an account or a redirect service.
- **What the privacy page says must match the code.** Inputs live in React state, logo files in
  memory, style choices in `localStorage` under `qrstudiostyle.v1`. No payload is stored.
- **One accent colour.** Lime, from `styles/tokens.css`. Change tokens, not components.
- **Every page has metadata** built with `pageMetadata()`. No page ships without a title,
  description and canonical URL.
- **No user-facing prose without the humanizer pass** (§4).
- **Ads are off until AdSense approves the site.** `ads.enabled` stays `false`.
- **Never commit `.env`.** The shape goes in `.env.example`; production values live in the server's
  `shared/.env`.
- **Tests come first** (§9). `bun run verify` must pass before a commit that changes pages,
  components or `lib/`.
- **Keep the licence files.** `lib/qr/vendor/qrcode.LICENSE` and `lib/qr/kateqr.LICENSE` ship with
  their code. Do not strip the copyright lines.

---

## 2. Structure

```
app/                        routes
  (en)/                     the English tree, unprefixed URLs, root layout
  [locale]/                 every translated tree, root layout per direction
  global-not-found.tsx      themed 404 for unmatched URLs
  og/route.tsx              generated social images
  sitemap.ts                every page × every locale, with alternates
  robots.ts                 crawl rules
components/
  site-shell.tsx            <html lang dir>, fonts, header, main, footer, ads
  site-header.tsx           nav, locale-aware
  site-footer.tsx           footer plus the language switcher
  language-switcher.tsx     one link per available locale
  qr-studio.tsx             the client tool: form, style, export, clipboard
  pages/                    one body component per page, takes { locale, t }
lib/
  seo.ts                    pageMetadata(), guideJsonLd()
  guides.ts                 the guide registry: slug, minutes, date
  layout-meta.ts            root metadata and viewport
  fonts.ts                  the two next/font declarations
  i18n/locales.ts           LOCALES, LOCALE_INFO, localePath, languageAlternates
  i18n/messages.ts          Messages type, TRANSLATIONS, getMessages, availableLocales
  i18n/format.ts            Intl date and number formatting
  i18n/markdown.tsx         markdown subset to React elements
  qr/payloads.ts            one builder per payload type, localisable labels
  qr/matrix.ts              matrix and error correction
  qr/scene.ts               layout, logo, quiet zone
  qr/render.ts              SVG and canvas output
  qr/checks.ts              contrast, coverage, density, localisable messages
  qr/vendor/                qrcode-generator 2.0.4 (MIT)
messages/                   en.json is the source of truth; one file per locale
styles/                     tokens.css, bulma-theme.css, app.css
e2e/                        Playwright specs, named *.e2e.ts
site.config.ts              name, domain, nav, footer, ads, analytics
scripts/                    deploy, smoke, copy-lint, i18n-check
deploy/                     Caddyfile and systemd examples
```

Rules:

- Server components by default. Only `components/qr-studio.tsx` needs `'use client'`.
- Pages import `pageMetadata` from `lib/seo.ts`. Do not hand-write `<meta>` tags.
- Guide metadata lives in `lib/guides.ts`; the index, home page and sitemap all read it.
- Do not import from `app/` into `components/`. The dependency points the other way.
- There is no style guide route. If a new design primitive is needed, record it in `DESIGN.md`
  before using it on a page.
- Two root layouts, because `<html lang>` and `<html dir>` differ per locale. A page is a thin route
  file over a body component in `components/pages/`; the body takes `{ locale, t }` and never reads
  a message file itself.

---

## 2.1 Languages

Twelve locales, `en` first: en, zh, hi, es, ar, fr, bn, pt, id, ur, ru, de. English lives at the
unprefixed URL, every other locale under `/<code>`.

- `messages/en.json` is the only place a user-visible string lives. Chrome, every page, the guide
  prose, the FAQ, the consent dialog, and the whole tool interface, under the `tool` namespace.
  Prose is markdown; `<Markdown text locale />` renders a subset to React elements and localises
  internal links. Never inject HTML.
- `lib/guides.ts` keeps slug, read time and date. Titles, descriptions and bodies are in messages,
  under `guides.items.<slug>`.
- The tool takes `t: Messages['tool']` as a prop. It stays a client component; the page passes the
  namespace down. Interface strings only: payload formats (`WIFI:T:…`, vCard, `mailto:`) and every
  byte-packing rule are not translatable and must not move.
- `lib/i18n/messages.ts`'s `TRANSLATIONS` is the list of locales this build can serve. A locale
  listed there needs `messages/<code>.json` with the same shape; `bun run i18n:check` enforces that
  and fails on a file that is still a byte-for-byte copy of English.
- `lib/i18n/locales.ts` is shared with `templates/website` and must stay identical to it. A fix in
  one is portable to the other; do not fork it here.
- Adding a language: add the code to `LOCALES` and `LOCALE_INFO`, add the file, add the line to
  `TRANSLATIONS`, translate it. The routes, hreflang, sitemap and switcher follow automatically.
- `localePath(locale, path)` builds every internal href. Never hand-concatenate a locale prefix.
- Arabic and Urdu are RTL. Use logical properties (`margin-inline-start`, `padding-inline`,
  `text-align: start`, `border-inline-start`) in new CSS. The QR canvas itself is never mirrored.
- IBM Plex Sans covers Latin only. `--font-sans` falls through to the system faces for Arabic,
  Devanagari, Bengali and Chinese; do not add a webfont for them.

---

## 3. Visual system

`DESIGN.md` is the specification. The short version:

- IBM Plex Sans for headings and body, JetBrains Mono for labels and code. Headline hierarchy comes
  from size and weight.
- Hairline borders, 3 to 6px radii, no shadows except the consent dialog.
- Sections with 3 to 5.5rem vertical padding. Content max 1120px, prose max 66ch.
- Buttons: 44px tall, square corners, mono label. One primary action per screen.
- Forms: Bulma structure, tokens for colour, accent focus ring.
- The generator sits above the fold. No marketing between the input and the result.

Before shipping a page, walk the anti-generic checklist in `DESIGN.md` §7. In particular: no gradient
hero, no three identical icon cards, no emoji headings, no stock photography, no invented
testimonials or metrics.

---

## 4. Copy and the humanizer skill

All user-facing prose goes through the **humanizer** skill before it is committed. It is installed
globally at `~/.agents/skills/humanizer` (MIT, by blader) and can be loaded with the `skill` tool,
id `humanizer`.

Workflow:

1. Write the draft.
2. Run the skill on the page or on the text.
3. Apply the rewrite, keeping every fact, number, date and claim.
4. Run `bun run copy-lint`.
5. Read it once out loud.

`copy-lint` flags the obvious tells: em dashes, curly quotes, "seamless", "delve", "elevate",
"unlock", "leverage", "robust", "crucial", "pivotal" and similar. It is a blunt net, not a style
guide. Rewrite flagged lines; use `// copy-ok` only when the word is literally required.

House voice:

- State the point first. No staged run-up.
- One idea per paragraph. Vary sentence length.
- Use a number when you have one. "Four modules" beats "a few modules".
- Name the failure before the fix.
- Do not close a section by repeating it.
- No bold labels on every list item.
- No exclamation marks outside genuine quoted speech.
- If a sentence could appear on any product page, delete it.

Claims about QR behaviour must be true for this implementation. Payload formats, recovery
percentages and size advice must match `lib/qr/` and the actual controls in
`components/qr-studio.tsx`.

---

## 5. Data and privacy contract

This is the product promise and the privacy page. Keep them in sync.

- Payload values are React state. They are not written to storage and not sent anywhere.
- A logo file is read with `FileReader` into a data URL in memory. It is never uploaded, and
  `loadStyle` forces `logo.src` to `null` on every load, so it is never persisted.
- `localStorage` key `qrstudiostyle.v1` holds style only: error correction, quiet zone, module and
  corner shape, colours, gradient angle, logo geometry, PNG size.
- The editor and export path make no HTTP requests. `e2e/tool.e2e.ts` asserts this with the browser
  offline.
- Clipboard access happens only when the user presses Copy image.
- A code is static. There is no redirect layer, so a code cannot be edited after export. Do not add
  one without changing the copy, the privacy page and the terms.
- Advertising is off. When enabled, the AdSense script loads only after consent
  (`consent.ads.v1`). Declining loads nothing.

---

## 6. SEO

### Every page

- `pageMetadata({ title, description, path, locale })` from `lib/seo.ts`. It emits the canonical,
  the full `alternates.languages` map, `openGraph.locale` and the JSON-LD `inLanguage`, so the
  locale argument is required for anything under `/[locale]`.
- One `<h1>`. Sentence case headings.
- Title: 50 to 60 characters, useful words first. Description: 120 to 160 characters, written like
  ad copy, not a summary.
- Canonical URL exactly matches the route.
- Internal links from at least two other pages. Guide pages end with the next guide.

### Site

- `app/sitemap.ts` covers every static route and every guide, times every available locale, and
  each entry carries the whole language map.
- `app/robots.ts` allows the site and points at the sitemap. There is no style guide to block.
- JSON-LD: `WebSite` on the home page, `Article` on guides, `FAQPage` on the FAQ.
- FAQ JSON-LD and the visible FAQ must come from the same array. Never edit one only.
- OG images are generated at `/og?title=...` and referenced by `pageMetadata`.

### Retired URLs

These routes were shipped by mistake from the template and must stay gone:

```
/styleguide
/guides/add-a-page
/guides/deploy-to-a-vps
/guides/turn-on-adsense
```

They must not appear in the registry, navigation, footer, sitemap or robots. `lib/guides.test.ts`,
`e2e/site.e2e.ts` and `scripts/smoke.mjs` all check this. If one comes back, the test is the bug
report.

### Content

- Guides start with the reader's problem, not the product's features.
- Ten useful pages exist before AdSense is applied for.
- No keyword stuffing, no doorway pages, no spun content.
- Images: real screenshots or none. Alt text describes the image.
- Target long-tail queries first: a new site will not rank for "qr code".

---

## 7. Ads

Ads are off in `site.config.ts`. Turning them on happens after approval and needs a deploy.

1. Create the ad units in AdSense.
2. Set in production `shared/.env`:
   ```
   NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-...
   NEXT_PUBLIC_ADSENSE_SLOT_INLINE=...
   NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=...
   ```
3. Set `ads.enabled: true` in `site.config.ts`.
4. Rebuild and deploy. `NEXT_PUBLIC_*` values are compiled in.
5. Replace the placeholder in `public/ads.txt` with the AdSense line.
6. Test consent: accept, decline, reload. Declining must prevent the script from loading.

Placement: one slot after a guide's middle sections, one at the end. Never on the generator, never
between a form field and the download buttons.

Policy: never click your own ads, never ask anyone to, never buy traffic. No paywall on the
generator.

---

## 8. Deploy

The script assumes one small VPS running Caddy, with releases in timestamped folders and a
`current` symlink. Deployment is a human action. Never run it from a feature branch, and never push,
tag or publish as part of an agent run.

One-time server setup:

```bash
adduser deploy
usermod -aG sudo deploy
ufw allow OpenSSH && ufw allow 80,443/tcp && ufw enable
apt install -y caddy
```

As `deploy`:

```bash
curl -fsSL https://bun.sh/install | bash
sudo mkdir -p /srv/qr-studio/releases /srv/qr-studio/shared
sudo chown -R deploy:deploy /srv/qr-studio
```

Copy `deploy/app.service.example` to `/etc/systemd/system/qr-studio.service` and adjust paths. Copy
`deploy/Caddyfile.example` to `/etc/caddy/Caddyfile` and set the domain. Allow the restart without a
password:

```bash
echo 'deploy ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart qr-studio, /usr/bin/systemctl status qr-studio' \
  | sudo tee /etc/sudoers.d/qr-studio
```

Deploy:

```bash
export DEPLOY_HOST=deploy@203.0.113.10
export DEPLOY_PATH=/srv/qr-studio
export SERVICE_NAME=qr-studio
export HEALTH_URL=http://127.0.0.1:3100/

./scripts/deploy.sh          # or DRY_RUN=1 first
```

The script restores the previous symlink if the health check fails. Roll back the same way by hand:

```bash
ssh deploy@host 'ln -sfn /srv/qr-studio/releases/<previous> /srv/qr-studio/current && sudo systemctl restart qr-studio'
```

Logs: `journalctl -u qr-studio -f`. Keep production variables in `/srv/qr-studio/shared/.env`,
`chmod 600`.

---

## 9. Tests and TDD

Write the test first. A bug fix is not done until a test fails on the old code and passes on the new
one.

### Unit tests: Bun

`bun test` discovers `lib/**/*.test.ts`. No config.

Cover:

- Payload builders and escaping, including Wi-Fi and vCard special characters.
- Matrix, scene and check invariants (contrast, quiet zone, logo coverage, pixels per module).
- Metadata builders.
- Guide registry, nav routes, sitemap contents, robots rules.
- The retired URL list above.

Do not unit test React markup. If it needs a browser to be true, it is an e2e test.

### E2E tests: Playwright

`e2e/*.e2e.ts`. The suffix matters: `bun test` ignores it, Playwright only runs it.

`playwright.config.ts` starts a production build on port 3210 and runs every spec twice, desktop
Chrome and Pixel 7. Dev-server HMR noise is not allowed to fail the suite.

Cover the user-visible contract:

- Every main route returns 200 and renders its `h1`.
- Home to a guide and back through the guide index.
- Title, description, canonical and OG image on a guide.
- The generator after hydration (`data-hydrated="true"`): tabs, exports, PNG decoding with jsQR,
  logo, checks, style persistence.
- No network requests while editing or exporting.
- Ads stay off while `ads.enabled` is false.
- Retired URLs and `/styleguide` return 404.
- The sitemap lists at least ten current URLs and none of the retired ones.
- No console errors, no horizontal overflow.

Rules that keep the suite fast and stable:

- Web-first assertions, never `waitForTimeout`.
- One behaviour per test.
- Do not assert exact marketing copy unless the copy is the contract.
- No shared mutable state between specs.

### Commands

```bash
bun test                 # unit
bun run test:watch       # unit, watch mode
bun run test:e2e         # Playwright, desktop + mobile
bun run test:e2e:ui      # Playwright UI mode, local only
bun run verify           # typecheck, copy-lint, unit, build, smoke, e2e
bun run i18n:check       # every locale file matches en.json and is not a copy
```

`i18n:check` is not part of `verify` yet: the eleven non-English files are still English copies, so
it fails by design. It has to pass before a deploy that adds translations.

### Manual checks before a release

- 360px, 768px and 1440px. No horizontal scroll.
- Keyboard only: skip link, tabs, style panel, download buttons.
- JavaScript disabled: guides, FAQ and policy pages still read. The generator needs JavaScript and
  says so.
- Lighthouse mobile: performance 90+, accessibility 95+, SEO 100.
- One printed guide page and one exported code, tested with a phone.

---

## 10. Security and environment

- `NEXT_PUBLIC_*` is public. Never put a secret behind that prefix.
- `.env` is gitignored, `chmod 600` on the server.
- The generator has no server endpoint, so there is no input to rate limit. If an endpoint is added,
  validate and limit it.
- Logo files are user input. The browser decodes them; keep the type and size checks in `loadLogo`.
- Do not inject the rendered scene with unsanitised third-party HTML. `sceneToSvg` is the only
  writer and it escapes text.
- Caddy sets `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. Add HSTS once
  HTTPS is confirmed.
- Keep dependencies current. Next and React patch security issues regularly.

---

## 11. Git and release

- Work on a branch. Do not push, tag or publish from an agent run.
- Commit subject: imperative, under 72 characters, no trailing period. Body explains why.
- Do not commit build output (`.next/`, `out/`), `node_modules/`, `.env` or editor files.
- A release is tagged only after the deploy succeeded, by a human.

---

## 12. Definition of done

- [ ] The generator still works offline and makes no requests while editing or exporting.
- [ ] Home page, FAQ, about, contact, privacy and terms carry QR Studio copy, not template copy.
- [ ] Every guide exists in `lib/guides.ts`, has a body in `messages/en.json` and a route in both
      route trees.
- [ ] Retired URLs return 404 and appear nowhere in nav, sitemap or robots.
- [ ] Every page has title, description, canonical and OG image.
- [ ] FAQ JSON-LD matches the visible FAQ.
- [ ] No `TODO`, `Lorem ipsum` or placeholder copy in rendered HTML.
- [ ] `bun run verify` passes.
- [ ] 360px, 768px and 1440px checked; keyboard checked; no console errors.
- [ ] Privacy copy matches the storage keys and the logo handling in code.
- [ ] Every translated page renders with the right `lang`, `dir` and canonical, and the tool is
      translated too, not only the page around it.
- [ ] `bun run i18n:check` passes for every locale that claims to be translated.
- [ ] Licence files and credits are intact.

---

## 13. Anti-patterns

- Uploading payloads or logo files to a server.
- Adding a shortener, redirect layer or analytics "for later" without changing the privacy page.
- Inventing scan statistics, user counts or testimonials.
- Turning ads on before approval.
- Reintroducing template routes, copy or the old brand mark.
- Adding Tailwind, shadcn, Radix or a second CSS framework.
- Adding a CMS or a database.
- Rewriting the design system per page because "this page is different".
- Writing copy that sounds like a press release. State the fact.
- Hardcoding a user-visible string in a component. It goes in `messages/en.json`.
- Translating a payload format. `WIFI:T:WPA;S:…` is a protocol, not prose.
- Mirroring the QR preview in RTL, or flipping a colour. Direction changes layout, not data.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
