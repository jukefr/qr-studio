import { IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';

/**
 * The two typefaces, declared once. Both root layouts and the global 404 load
 * the same objects, so the font files are shared rather than downloaded twice.
 */
export const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});
