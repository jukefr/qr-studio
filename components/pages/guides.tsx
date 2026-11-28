import Link from 'next/link';

import { GuideList } from '@/components/guide-list';
import { Hero } from '@/components/hero';
import { Emphasis } from '@/components/pages/text';
import { Markdown } from '@/lib/i18n/markdown';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

export function GuidesPage({ locale, t }: { locale: Locale; t: Messages }) {
  return (
    <>
      <Hero
        eyebrow={t.guides.hero.eyebrow}
        title={<Emphasis text={t.guides.hero.title} emphasis={t.guides.hero.emphasis} />}
        lede={t.guides.hero.lede}
        actions={
          <Link href={localePath(locale, '/')} className="button is-primary">
            {t.guides.action}
          </Link>
        }
      />

      <section className="section">
        <div className="wrap">
          <GuideList locale={locale} t={t} />
        </div>
      </section>

      <section className="section">
        <div className="wrap--prose prose">
          <Markdown text={t.guides.body} locale={locale} />
        </div>
      </section>
    </>
  );
}
