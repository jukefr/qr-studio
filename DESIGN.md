# Design: QR Studio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: playful
- Shape of the first page: Workbench (draw `f7e966`, swapped from Marquee Hero so the live generator sits above the fold)
- Theme: Overprint (crisp cotton-white stock, deep slate-black ink, wide heavy Anybody capitals over Archivo, flat square fills, trans-flag-coded Pass 1 sky blue and Pass 2 rose pink multiplying to periwinkle where they cross)
- Axes: light/grotesk-heavy/cool · posture: full-palette · overprint: white

## Tokens
`styles/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.8% 0.005 248);  --color-paper-2: oklch(94.2% 0.008 248);  --color-paper-3: oklch(90.2% 0.011 248);
  --color-sheet: oklch(99% 0.005 248);  --color-ink: oklch(17.5% 0.015 260);  --color-ink-2: oklch(29.5% 0.016 260);
  --color-muted: oklch(43.5% 0.018 258);  --color-rule: oklch(82.5% 0.015 252);
  --color-accent: oklch(79.5% 0.122 226);  --color-accent-ink: oklch(17.5% 0.015 260);  --color-focus: oklch(44% 0.09 235);
  --color-accent-2: oklch(80.2% 0.104 4);  --color-accent-2-ink: oklch(17.5% 0.015 260);
  --color-mix: oklch(58.1% 0.092 251);  --blend: multiply;  --texture-opacity: 0.05;
  --font-display: var(--font-anybody), var(--font-plex-sans), ui-sans-serif, sans-serif;
  --font-body: var(--font-archivo), var(--font-plex-sans), ui-sans-serif, sans-serif;
  --font-outlier: var(--font-archivo-narrow), var(--font-archivo), ui-sans-serif, sans-serif;
  --font-code: var(--font-jetbrains-mono), ui-monospace, monospace;
  --radius-card: 0;  --radius-pill: 0;  --rule-hair: 1px;  --rule-edge: 2px;  --rule-bar: 4px;
  --shadow-card: none;  --tracking-display: -0.01em;  --display-weight: 900;  --display-stretch: 136%;
}
```
The 4px spacing scale, fluid display scale, z-index ladder and Floor base rules live in `styles/tokens.css` and `styles/base.css`.

## Controls
- Primary: Pass 1 sky blue (`--color-accent`) with deep ink (`--color-accent-ink`) and a flat `2px` ink border (`--color-ink`), `Archivo Narrow 600` uppercase untracked, `0px` radius, `46px` height; hover pulls at once to Pass 2 rose pink (`--color-accent-2`), press drops to `--color-ink` with cotton-white type.
- Secondary: flat `2px` ink border (`--color-ink`), same `0px` radius and `46px` height; hover inverts to ink fill with cotton-white type.
- Links: ink text underlined in deep sky blue (`--color-focus`, 7.17:1 on cotton-white stock; Pass 1 `--color-accent` 10.27:1 on ink slabs).
- Proof plate: flat square `2px` ink frame topped by a `4px` ink bar and a two-pass multiply registration header where Pass 1 sky blue and Pass 2 rose pink cross cleanly into periwinkle with zero type on the overlap.
- Never a third ink; never paint periwinkle directly on UI surfaces; never use either pass colour as running text.

## Motion
- Character: still; the press does not tween. State swaps happen instantaneously with zero scroll reveals, floats, or loops; `prefers-reduced-motion` stays identical.

## Exports
`styles/tokens.css`, `styles/base.css`, `styles/bulma-theme.css` and `styles/app.css` in this project.
