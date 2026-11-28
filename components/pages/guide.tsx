import { Article } from '@/components/article';
import { JsonLd } from '@/components/json-ld';
import { guideBySlug } from '@/lib/guides';
import { formatDate } from '@/lib/i18n/format';
import { Markdown } from '@/lib/i18n/markdown';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { fill } from '@/components/pages/text';
import { guideJsonLd } from '@/lib/seo';
import { site } from '@/site.config';

export function GuidePage({
  locale,
  t,
  slug,
}: {
  locale: Locale;
  t: Messages;
  slug: keyof Messages['guides']['items'];
}) {
  const guide = guideBySlug(slug);
  if (!guide) return null;

  const copy = t.guides.items[slug];
  const meta = fill(t.guides.guideMeta, {
    readTime: fill(t.guides.minRead, { minutes: guide.minutes }),
    date: formatDate(locale, guide.date),
  });

  return (
    <>
      <JsonLd
        data={guideJsonLd({
          title: copy.title,
          description: copy.description,
          path: `/guides/${slug}`,
          date: guide.date,
          locale,
        })}
      />

      <Article
        title={copy.title}
        description={copy.description}
        meta={meta}
        locale={locale}
        backLabel={t.guides.backLabel}
      >
        <Markdown text={copy.body} locale={locale} />
      </Article>
    </>
  );
}

/** Titles and descriptions for a guide route, English or translated. */
export function guideMetadataCopy(t: Messages, slug: keyof Messages['guides']['items']) {
  const copy = t.guides.items[slug];
  return {
    title: `${copy.title} · ${site.name}`,
    description: copy.description,
  };
}
