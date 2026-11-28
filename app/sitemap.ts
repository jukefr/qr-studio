import type { MetadataRoute } from 'next';

import { site } from '@/site.config';
import { guides } from '@/lib/guides';
import { languageAlternates, localePath } from '@/lib/i18n/locales';
import { availableLocales } from '@/lib/i18n/messages';

// Static pages change with a release, not on every request.
const SITE_UPDATED = new Date('2026-11-28T00:00:00Z');

const staticRoutes: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}> = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/guides', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/faq', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
];

/**
 * Every page in every available locale, and every entry carries the full
 * language map. Search engines use one of the alternates to discover the rest,
 * so listing each URL once with its map is enough and avoids duplicate clusters.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const locales = availableLocales();
  const routes = [
    ...staticRoutes.map((route) => ({ ...route, lastModified: SITE_UPDATED })),
    ...guides.map((guide) => ({
      path: `/guides/${guide.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
      lastModified: new Date(`${guide.date}T00:00:00Z`),
    })),
  ];

  return routes.flatMap((route) =>
    locales.map((locale) => ({
      url: new URL(localePath(locale, route.path), site.domain).toString(),
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: {
        languages: languageAlternates(route.path, site.domain, locales),
      },
    })),
  );
}
