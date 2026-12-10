# AGENTS.md — QR Studio

Bun + Next 16 + Bulma (`DESIGN.md`, Overprint theme / trans-flag-coded cotton white + sky blue & rose pink passes in `styles/tokens.css`; no Tailwind/CMS/DB). Docs: `node_modules/next/dist/docs/`.

## Commands
- Unit / checks: `bun test <path>` / `bun run typecheck && bun run copy-lint && bun run i18n:check`
- E2E / full gate: `bun run test:e2e` / `bun run verify`

## Guardrails
- Browser-only QR generation: no uploads, accounts, or redirect links; `qrstudiostyle.v1` is style-only; keep privacy page synced.
- Keep retired routes gone (`/styleguide`, `/guides/add-a-page`, `/guides/deploy-to-a-vps`, `/guides/turn-on-adsense`).
- All copy in `messages/en.json` (never translate QR protocol syntax or mirror QR canvas in RTL); use `localePath()` + `pageMetadata()`.
- `ads.enabled = false` until approved; keep `lib/qr/vendor/qrcode.LICENSE` & `lib/qr/kateqr.LICENSE`; no `app/` imports in `components/` or secrets in `NEXT_PUBLIC_*`.
