import type { Messages } from '@/lib/i18n/messages';

export type GuideSlug = keyof Messages['guides']['items'];

export type Guide = {
  slug: GuideSlug;
  minutes: number;
  date: string;
};

// The slug, read time and date live here; every word of copy lives in
// `messages/<locale>.json` under `guides.items`, so a translator never has to
// touch TypeScript.
export const guides: Guide[] = [
  { slug: 'qr-code-for-a-link', minutes: 5, date: '2026-11-28' },
  { slug: 'wifi-qr-code', minutes: 5, date: '2026-11-28' },
  { slug: 'qr-code-with-a-logo', minutes: 6, date: '2026-11-28' },
  { slug: 'print-a-qr-code', minutes: 6, date: '2026-11-28' },
];

export function guideBySlug(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}
