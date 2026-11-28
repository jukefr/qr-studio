import { Hero } from '@/components/hero';
import { Emphasis, fill } from '@/components/pages/text';
import { Markdown } from '@/lib/i18n/markdown';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

export function PolicyPage({
  locale,
  t,
  page,
}: {
  locale: Locale;
  t: Messages;
  page: 'privacy' | 'terms';
}) {
  const copy = t[page];

  return (
    <>
      <Hero
        eyebrow={copy.hero.eyebrow}
        title={<Emphasis text={copy.hero.title} emphasis={copy.hero.emphasis} />}
        lede={copy.hero.lede}
      />

      <section className="section">
        <div className="wrap--prose prose">
          <Markdown text={fill(copy.body, { email: site.email })} locale={locale} />
        </div>
      </section>
    </>
  );
}
