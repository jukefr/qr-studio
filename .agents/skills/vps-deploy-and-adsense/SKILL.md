---
name: vps-deploy-and-adsense
description: "Deploy QR Studio (`qr.juke.fr`) to the VPS via `scripts/deploy.sh`, roll back releases, run the post-deploy live audit, or enable AdSense after approval in `apps/qr-studio`. Use whenever preparing a QR Studio VPS deploy, checking server service/Caddy config, or configuring AdSense slots and consent."
---

# QR Studio VPS Deploy & AdSense Runbook

Deployment is an outward action: always confirm with the operator before running [scripts/deploy.sh](../../../scripts/deploy.sh) without `DRY_RUN=1`, tagging, or pushing. Never deploy from an unmerged feature branch.

## VPS Deploy (`qr.juke.fr`)
- Host layout: `/srv/qr-studio/releases/<timestamp>` with `/srv/qr-studio/current` symlink, `/srv/qr-studio/shared/.env` (`chmod 600`), unit `qr-studio.service` on loopback port `3100`, Caddy front door (templates in [deploy](../../../deploy)).
- Steps:
  ```bash
  bun run verify
  export DEPLOY_HOST=deploy@<host>
  export DEPLOY_PATH=/srv/qr-studio
  export SERVICE_NAME=qr-studio
  export HEALTH_URL=http://127.0.0.1:3100/
  DRY_RUN=1 ./scripts/deploy.sh
  ./scripts/deploy.sh   # only after explicit approval
  ```
- Rollback if needed (script also auto-rolls back on health-check failure):
  ```bash
  ssh "$DEPLOY_HOST" 'ln -sfn /srv/qr-studio/releases/<previous> /srv/qr-studio/current && sudo systemctl restart qr-studio'
  ```
- Inspect logs with `ssh "$DEPLOY_HOST" 'journalctl -u qr-studio -f'`.
- Immediately run the post-deploy live audit gate against production:
  ```bash
  bun run audit https://qr.juke.fr
  ```

## Enabling AdSense (After Approval Only)
Keep `ads.enabled` `false` in [site.config.ts](../../../site.config.ts) until AdSense approves the site. Once approved:
1. Set `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT_INLINE`, and `NEXT_PUBLIC_ADSENSE_SLOT_FOOTER` in production `/srv/qr-studio/shared/.env`.
2. Flip `ads.enabled: true` in [site.config.ts](../../../site.config.ts) and replace the placeholder in [public/ads.txt](../../../public/ads.txt).
3. Rebuild and deploy (`NEXT_PUBLIC_*` values compile at build time).
4. Verify consent (`consent.ads.v1`): accept loads ads; decline and reload loads zero ad scripts.
5. Placement rules: one inline slot after a guide's middle sections and one footer slot; never place ads on the QR generator or between form fields and download buttons; no paywall on the generator.

## Verification
- `bun run verify` passes locally before deploy.
- `bun run audit https://qr.juke.fr` exits `0` after deploy with Accessibility `100` and SEO `100`.
