# Design: QR Studio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: playful
- Shape of the first page: Workbench (draw `f7e966`, swapped from Marquee Hero so the live generator sits above the fold)
- Theme: Overprint (grey newsprint stock, near-black ink, wide heavy Anybody capitals over Archivo, flat square fills, Pass 1 teal and Pass 2 orange multiplying to moss where they cross)
- Axes: light/grotesk-heavy/cool · posture: full-palette · overprint: newsprint

## Tokens
`styles/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(91.5% 0.014 92);  --color-paper-2: oklch(87.5% 0.018 90);  --color-paper-3: oklch(83% 0.021 88);
  --color-sheet: oklch(96.5% 0.008 92);  --color-ink: oklch(17% 0.008 60);  --color-ink-2: oklch(29% 0.01 60);
  --color-muted: oklch(42% 0.012 70);  --color-rule: oklch(78% 0.02 85);
  --color-accent: oklch(65% 0.12 212);  --color-accent-ink: oklch(17% 0.008 60);  --color-focus: oklch(44% 0.1 220);
  --color-accent-2: oklch(71% 0.19 50);  --color-accent-2-ink: oklch(17% 0.008 60);
  --color-mix: oklch(35.5% 0.121 142);  --blend: multiply;  --texture-opacity: 0.06;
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
- Primary: Pass 1 teal (`--color-accent`) with near-black ink (`--color-accent-ink`), `Archivo Narrow 600` uppercase untracked, `0px` radius, `46px` height; hover pulls at once to Pass 2 orange (`--color-accent-2`), press drops to `--color-ink` with newsprint type.
- Secondary: flat `2px` inset ink outline (`--color-ink`), same `0px` radius and `46px` height; hover inverts to ink fill with newsprint type.
- Proof plate: flat square `2px` ink frame topped by a `4px` ink bar and a two-pass multiply registration header where Pass 1 teal and Pass 2 orange cross cleanly into moss with zero type on the overlap.
- Never a third ink; never paint moss directly; never use either pass colour as running text.

## Motion
- Character: still; the press does not tween. State swaps happen instantaneously with zero scroll reveals, floats, or loops; `prefers-reduced-motion` stays identical.

## Exports
`styles/tokens.css`, `styles/base.css`, `styles/bulma-theme.css` and `styles/app.css` in this project.
