import { Hero } from '@/components/hero';
import { Emphasis, fill } from '@/components/pages/text';
import { Markdown } from '@/lib/i18n/markdown';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

export function AboutPage({ locale, t }: { locale: Locale; t: Messages }) {
  return (
    <>
      <Hero
        eyebrow={t.about.hero.eyebrow}
        title={<Emphasis text={t.about.hero.title} emphasis={t.about.hero.emphasis} />}
        lede={t.about.hero.lede}
      />

      <section className="section">
        <div className="wrap--prose prose">
          <Markdown text={fill(t.about.body, { email: site.email })} locale={locale} />
        </div>
      </section>
    </>
  );
}
