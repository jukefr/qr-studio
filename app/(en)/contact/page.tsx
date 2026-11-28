import type { Metadata } from 'next';

import { ContactPage } from '@/components/pages/contact';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { getMessages } from '@/lib/i18n/messages';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(DEFAULT_LOCALE);
  return pageMetadata({ ...t.contact.meta, path: '/contact' });
}

export default async function Page() {
  const t = await getMessages(DEFAULT_LOCALE);
  return <ContactPage locale={DEFAULT_LOCALE} t={t} />;
}
