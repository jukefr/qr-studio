import { IBM_Plex_Sans, JetBrains_Mono, Red_Hat_Display, Red_Hat_Text } from 'next/font/google';

/**
 * Furrow display and body faces (Red Hat Display 600 + Red Hat Text 400/500),
 * plus IBM Plex Sans (retained in the fallback stack) and JetBrains Mono for
 * tabular matrix readouts and code snippets.
 */
export const display = Red_Hat_Display({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-red-hat-display',
  display: 'swap',
});

export const body = Red_Hat_Text({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-red-hat-text',
  display: 'swap',
});

export const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const fontVariables = `${display.variable} ${body.variable} ${sans.variable} ${mono.variable}`;
