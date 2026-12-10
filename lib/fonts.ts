import {
  Anybody,
  Archivo,
  Archivo_Narrow,
  IBM_Plex_Sans,
  JetBrains_Mono,
} from 'next/font/google';

/**
 * Overprint type system: wide heavy Anybody (variable width 100-150%, 900 display),
 * Archivo (400/600 body), and Archivo Narrow (600 small print & controls).
 * IBM Plex Sans stays in the fallback stack for Cyrillic/extended coverage and
 * JetBrains Mono stays for inline code snippets.
 */
export const display = Anybody({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-anybody',
  display: 'swap',
});

export const body = Archivo({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600'],
  variable: '--font-archivo',
  display: 'swap',
});

export const narrow = Archivo_Narrow({
  subsets: ['latin', 'latin-ext'],
  weight: ['600'],
  variable: '--font-archivo-narrow',
  display: 'swap',
});

export const sans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const fontVariables = `${display.variable} ${body.variable} ${narrow.variable} ${sans.variable} ${mono.variable}`;
