import type { Metadata, Viewport } from 'next';

import { site } from '@/site.config';

/**
 * The metadata both root layouts share. Pages override title and description
 * with `pageMetadata()`; this is the fallback for anything that does not.
 */
export const rootMetadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: '%s',
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author }],
  creator: site.author,
  publisher: site.author,
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_US',
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
    url: site.domain,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
  },
};

export const rootViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#17181c' },
    { media: '(prefers-color-scheme: light)', color: '#f6f2e9' },
  ],
};
