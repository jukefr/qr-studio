import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { guideBySlug, formatDate } from '@/lib/guides';
import { Article } from '@/components/article';
import { JsonLd } from '@/components/json-ld';

const guide = guideBySlug('wifi-qr-code')!;

export const metadata = pageMetadata({
  title: `${guide.title} · ${site.name}`,
  description: guide.description,
  path: `/guides/${guide.slug}`,
  type: 'article',
});

export default function WifiGuide() {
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
          A Wi-Fi code saves a guest from spelling out a password from a card. The phone reads the
          network name and password from the pattern and offers to join. The same data is readable
          by anyone with a camera, so decide where the code belongs before you print it.
        </p>

        <h2>Anyone who scans it can read the password</h2>
        <p>
          The password is stored in the code as plain text inside the Wi-Fi payload. There is no
          encryption and no account check. Any scanner app, including ones that show the raw
          contents instead of joining, will display it.
        </p>
        <p>
          Treat the printed code as a password written on the wall. Put it where guests already are:
          a table, a room, a counter. Keep it away from a street-facing window if the network is the
          one your own devices use. If the code is only for visitors, create a guest network and
          print a code for that instead.
        </p>

        <h2>Fill in the network details</h2>
        <p>
          Open the <strong>Wi-Fi</strong> tab. The fields map to the standard Wi-Fi payload:
        </p>
        <ul>
          <li><strong>Network name (SSID)</strong> must match exactly. Spaces and capitals count.</li>
          <li>
            <strong>Security</strong> is WPA / WPA2 / WPA3 for almost every current router. Choose
            WEP only for old hardware, and Open, no password for a network with no password.
          </li>
          <li><strong>Password</strong> is the network password, not the router admin password.</li>
          <li>
            <strong>This network is hidden</strong> adds the hidden flag. It does not make the
            network safer and it does not let a phone find a network that is out of range.
          </li>
        </ul>
        <p>
          The encoder escapes the characters that would otherwise break the payload: backslash,
          semicolon, comma, colon and double quote. A password containing those characters still
          works, but test it on a phone before you print a hundred cards.
        </p>

        <h2>Check it on both phone types</h2>
        <p>
          Scan the preview with an iPhone and with an Android phone. Both should show the network
          name and offer to join without asking you to type anything. If one joins and the other
          does not, the security type is the usual cause. Change it and scan again.
        </p>
        <p>
          The app on the phone does the joining. Some Android cameras open a prompt first, and some
          older phones ignore hidden networks until Bluetooth or location is on. That is the phone,
          not the code.
        </p>

        <h2>Changing the password</h2>
        <p>
          A Wi-Fi code is static. Change the router password and every printed code stops working.
          Keep the source file or a note with the SSID and security type so you can make a
          replacement without guessing. The password itself is not saved by this site, so keep it
          somewhere you control.
        </p>

        <h2>Print and place it</h2>
        <p>
          Use <strong>Download SVG</strong> for a printed sign or <strong>Download PNG</strong> at
          1024 pixels or more for a screen. Keep four modules of quiet zone around the code and test
          the print at full size. The <Link href="/guides/print-a-qr-code">print guide</Link> covers
          size and contrast.
        </p>

        <div className="callout">
          <p>
            A guest network with a rotating password is the safe version of this idea. The code
            leaks the password by design, so give it a password you are willing to publish.
          </p>
        </div>

        <p>
          Next: <Link href="/guides/print-a-qr-code">print a QR code that scans</Link>, or read about{' '}
          <Link href="/guides/qr-code-with-a-logo">adding a logo</Link>.
        </p>
      </Article>
    </>
  );
}
