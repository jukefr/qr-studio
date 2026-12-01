# Design: QR Studio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Narrative Workflow (draw `88cf63`)
- Theme: Furrow (warm archival manila paper, near-black ink rules, tangerine signal, grass-green verification)
- Axes: light/grotesk-sans/warm · posture: committed

## Tokens
`styles/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(96% 0.011 85);  --color-paper-2: oklch(99.2% 0.006 85);  --color-paper-3: oklch(92% 0.016 85);
  --color-sheet: oklch(99% 0.005 85);  --color-ink: oklch(18% 0.006 60);  --color-ink-2: oklch(28% 0.008 60);
  --color-muted: oklch(44% 0.012 60);  --color-rule: oklch(84% 0.014 82);  --color-field-edge: oklch(52% 0.014 70);
  --color-accent: oklch(70% 0.19 40);  --color-accent-ink: oklch(18% 0.006 60);  --color-focus: oklch(54% 0.19 38);
  --color-green: oklch(44% 0.11 150);  --color-green-soft: oklch(92% 0.04 150);
  --font-display: var(--font-red-hat-display), var(--font-plex-sans), ui-sans-serif, sans-serif;
  --font-body: var(--font-red-hat-text), var(--font-plex-sans), system-ui, sans-serif;
  --font-outlier: var(--font-jetbrains-mono), ui-monospace, monospace;
  --radius-card: 10px;  --radius-entry: 14px;  --radius-pill: 6px;  --rule-hair: 1px;
  --shadow-card: 0 1px 2px oklch(18% 0.006 60 / 0.08), 0 14px 28px -16px oklch(18% 0.006 60 / 0.24);
  --shadow-lift: 0 1px 1px oklch(18% 0.006 60 / 0.1), 0 2px 4px -1px oklch(18% 0.006 60 / 0.1), 0 24px 44px -20px oklch(18% 0.006 60 / 0.36);
}
```
The 4px spacing scale, fluid display scale, easings and durations live in `styles/tokens.css`, and Floor base rules live in `styles/base.css`.

## Controls
- Primary: tangerine fill (`--color-accent`) with near-black ink (`--color-accent-ink`) · `6px` radius · `44px` height, moulded inset edge, 1px active sink. Never use tangerine as type colour; links stay ink with a tangerine underline.
- Secondary: warm white (`--color-paper-2`) with `--color-field-edge` border · same radius and height.
- Proof card: ink-capped header bar over an 8px notebook-grid preview bed (`--color-grid`), `14px` radius, `1px` ink ring and `--shadow-lift`.

## Motion
- Character: calm; state transitions only (`--dur-micro` 120ms, `--dur-short` 220ms), no scroll reveals, hero contour canvas renders statically on load and resize, and `prefers-reduced-motion` settles instantly.

## Exports
`styles/tokens.css`, `styles/base.css`, `styles/bulma-theme.css` and `styles/app.css` in this project.
