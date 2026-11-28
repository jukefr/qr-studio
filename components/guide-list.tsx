import Link from 'next/link';

import { fill } from '@/components/pages/text';
import { guides } from '@/lib/guides';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

export function GuideList({
  limit,
  locale,
  t,
}: {
  limit?: number;
  locale: Locale;
  t: Messages;
}) {
  const list = typeof limit === 'number' ? guides.slice(0, limit) : guides;

  return (
    <div className="guide-list">
      {list.map((guide) => {
        const copy = t.guides.items[guide.slug];
        return (
          <Link
            key={guide.slug}
            href={localePath(locale, `/guides/${guide.slug}`)}
            className="guide-link"
          >
            <span className="guide-link__title">{copy.title}</span>
            <span className="guide-link__time">
              {fill(t.guides.listMinutes, { minutes: guide.minutes })}
            </span>
            <p className="guide-link__desc">{copy.description}</p>
          </Link>
        );
      })}
    </div>
  );
}
