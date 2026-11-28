import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';

export const metadata = pageMetadata({
  title: `About QR Studio, a browser-only QR code generator`,
  description:
    'A browser-only QR generator for links, Wi-Fi and contact cards. What it stores, how it is paid for and who makes it.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <>
      <Hero
        eyebrow="About"
        title={
          <>
            A QR generator that runs on <em>your device</em>.
          </>
        }
        lede="QR Studio builds the pattern in your browser. Nothing you type is uploaded, and there is no account to create."
      />

      <section className="section">
        <div className="wrap--prose prose">
          <h2>Why it exists</h2>
          <p>
            Most free QR tools upload the content to a server and hand back an image. Some add a
            redirect in the middle so the destination can change later. Others put the SVG export
            behind an account. That is a lot of machinery for a pattern that a browser can draw on
            its own.
          </p>
          <p>
            QR Studio keeps the whole job local. The matrix, the preview, the checks and the export
            all run in the page. Turn off the network after the page loads and it still works.
          </p>

          <h2>What it makes</h2>
          <p>
            Nine payload types: a website link, plain text, a Wi-Fi network, a contact card, an
            email, a text message, a phone number, a map location and a calendar event. Each one has
            real fields rather than a box for raw syntax, so the escaping is handled for you.
          </p>
          <p>
            The style panel changes module shape, corner shape, colours, gradients and the quiet
            zone. A logo can sit in the middle, with error correction raised to match. Before you
            export, the page checks contrast, quiet zone, logo coverage and pixels per module.
          </p>

          <h2>What it stores</h2>
          <p>
            The server stores nothing about your codes. Form values live in page memory until you
            reload. Style choices are saved in your browser under <code>qrstudiostyle.v1</code>, so
            the next visit starts with the same colours and shapes. The logo file is not part of
            that record: it stays in memory for the current page only.
          </p>
          <p>
            The <Link href="/privacy">privacy page</Link> lists the full picture, including what
            happens if advertising is switched on.
          </p>

          <h2>Who makes it</h2>
          <p>
            QR Studio is a GrindApp project. It is a small tool built by one team, without a
            sales call or an enterprise plan. Bug reports and licensing questions go to{' '}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>

          <h2>How it is paid for</h2>
          <p>
            Advertising, when it is enabled, and nothing else. There is no paid tier, no redirect
            service and no limit on downloads. Ads stay off until they are approved, and the{' '}
            <Link href="/privacy">privacy page</Link> explains the consent gate.
          </p>

          <h2>Credits</h2>
          <p>
            The QR encoder is qrcode-generator 2.0.4 by Kazuhiko Arase, MIT licensed. Parts of the
            matrix and render code are adapted from kateqr, also MIT licensed. The licence files
            ship in the repository.
          </p>

          <p>
            Start with <Link href="/guides/qr-code-for-a-link">a link code</Link> or{' '}
            <Link href="/guides/print-a-qr-code">printing one that scans</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
