import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { guideBySlug, formatDate } from '@/lib/guides';
import { Article } from '@/components/article';
import { JsonLd } from '@/components/json-ld';

const guide = guideBySlug('qr-code-for-a-link')!;

export const metadata = pageMetadata({
  title: `${guide.title} · ${site.name}`,
  description: guide.description,
  path: `/guides/${guide.slug}`,
  type: 'article',
});

export default function LinkGuide() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          datePublished: guide.date,
          dateModified: guide.date,
          author: { '@type': 'Organization', name: site.author },
        }}
      />

      <Article
        title={guide.title}
        description={guide.description}
        meta={`${guide.minutes} min read · ${formatDate(guide.date)}`}
      >
        <p>
          A link code is the simplest QR code and the easiest one to get wrong. The pattern is
          fixed when you download it, so a typo or a redirect you do not control follows the code
          for as long as it is in use.
        </p>

        <h2>Enter the address</h2>
        <p>
          Open the <strong>Website</strong> tab and type the address. A bare domain is fine:{' '}
          <code>example.com</code> becomes <code>https://example.com</code>. Keep the path and query
          string exactly as they appear in the browser, including capital letters. Many servers treat{' '}
          <code>/Menu</code> and <code>/menu</code> as different pages.
        </p>
        <p>
          The preview redraws on every keystroke. The line under it reports the QR version, the
          module count and the error correction level, for example{' '}
          <code>Version 3 · 29 × 29 modules · EC M</code>. Use that number when you compare two
          versions of the same link: a longer address produces a denser code.
        </p>

        <h2>Check the link before you make the code</h2>
        <p>
          Open the address in a private window first. A private window has no login cookie, so it
          shows what a stranger will see. If the page needs a session, the QR code will send most
          people to a sign-in screen.
        </p>
        <p>
          Watch for three failures:
        </p>
        <ul>
          <li>The link points at a preview or staging host that is not public.</li>
          <li>The link goes through a shortener with an expiry date or a redirect chain you do not
            control.</li>
          <li>The page is HTTP, so some scanners warn before opening it.</li>
        </ul>

        <h2>Scan it before you share it</h2>
        <p>
          Point a phone camera at the preview while the page is still open. The phone should offer
          the exact URL. Do this on a second phone if the code is going on a sign; camera apps
          differ in how they handle a link that is slightly damaged.
        </p>
        <p>
          If the code opens the wrong page, edit the field and scan again. Nothing is encoded until
          the moment you download, so the preview and the export always match.
        </p>

        <h2>Download</h2>
        <p>
          <strong>Download SVG</strong> gives a vector file for a designer or a printer.{' '}
          <strong>Download PNG</strong> gives a bitmap at the size selected in the export panel, from
          512 to 4096 pixels. A link code is usually shared on a screen, so 512 or 1024 is enough.
          For anything printed, see <Link href="/guides/print-a-qr-code">print a QR code</Link>.
        </p>

        <h2>When the destination changes</h2>
        <p>
          A static code cannot be edited. If the link moves, the old code keeps pointing at the old
          address until it fails. The usual workaround is a redirect on a domain you own, so you can
          change the target without reprinting. If you use one, test the redirect from a private
          window and keep the same URL for as long as the code is in use.
        </p>

        <div className="callout">
          <p>
            A free shortener is a third party holding the only copy of your destination. Use your
            own domain or keep the full address in the code.
          </p>
        </div>

        <p>
          Next: <Link href="/guides/print-a-qr-code">print a QR code that scans</Link>, or make a{' '}
          <Link href="/guides/wifi-qr-code">Wi-Fi code</Link> for the same room.
        </p>
      </Article>
    </>
  );
}
