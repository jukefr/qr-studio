import type { MetadataRoute } from 'next';

import { site } from '@/site.config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: new URL('/sitemap.xml', site.domain).toString(),
    host: new URL(site.domain).host,
  };
}
