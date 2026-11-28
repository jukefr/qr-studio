import { Hero } from '@/components/hero';
import { Emphasis } from '@/components/pages/text';
import { Markdown } from '@/lib/i18n/markdown';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

export function ContactPage({ locale, t }: { locale: Locale; t: Messages }) {
  return (
    <>
      <Hero
        eyebrow={t.contact.hero.eyebrow}
        title={<Emphasis text={t.contact.hero.title} emphasis={t.contact.hero.emphasis} />}
        lede={t.contact.hero.lede}
      />

      <section className="section">
        <div className="wrap--prose prose">
          <p style={{ fontSize: '1.3rem' }}>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
          <Markdown text={t.contact.body} locale={locale} />
        </div>
      </section>
    </>
  );
}
