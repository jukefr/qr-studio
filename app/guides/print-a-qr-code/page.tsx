import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { guideBySlug, formatDate } from '@/lib/guides';
import { Article } from '@/components/article';
import { JsonLd } from '@/components/json-ld';

const guide = guideBySlug('print-a-qr-code')!;

export const metadata = pageMetadata({
  title: `${guide.title} · ${site.name}`,
  description: guide.description,
  path: `/guides/${guide.slug}`,
  type: 'article',
});

export default function PrintGuide() {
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
          A code that scans on screen can still fail on paper. Printers soften edges, shrink the
          layout and add a sheen that reflects a phone flash. Size, contrast and the quiet zone are
          what decide whether the printed version works.
        </p>

        <h2>Choose SVG or PNG</h2>
        <p>
          <strong>SVG</strong> is the vector export. It scales to any physical size without losing
          the sharp module edges, so it is the better choice for a printer, a sign shop or a
          designer. Send the SVG as a file, not a screenshot of it.
        </p>
        <p>
          <strong>PNG</strong> is a bitmap at 512, 1024, 2048 or 4096 pixels. Use it when the printer
          or the layout tool cannot take SVG. The check panel warns when the selected size gives
          fewer than four pixels per module.
        </p>
        <p>
          A 4 cm code printed at 300 dpi needs about 472 pixels across. At 1024 pixels you have room
          to spare. Do not print a 512 pixel file at 10 cm and expect sharp edges.
        </p>

        <h2>Size it for the distance</h2>
        <p>
          The rough rule from sign work: the code should be about one tenth of the distance it will
          be scanned from. A code read from 30 cm needs to be around 3 cm across. A poster read from
          three metres needs about 30 cm.
        </p>
        <p>
          For a phone held close, do not go below 2 cm across. That is the practical floor for a
          clean print, and a dense code needs more.
        </p>

        <h2>Keep the quiet zone</h2>
        <p>
          The quiet zone is the empty border around the pattern. Four modules is the safe minimum.
          The margin slider in <strong>Style and size</strong> controls it, and the check panel
          reports an error below two modules.
        </p>
        <p>
          When you place the code in a layout, do not crop the border to make it fit. Give it its own
          white box, and keep other text and graphics outside that box.
        </p>

        <h2>Use dark modules on a light background</h2>
        <p>
          Scanners expect dark modules on a light surface. A light code on a dark background looks
          good and fails on a fair number of phones. If the design needs a dark panel, put the code
          on a white patch inside it.
        </p>
        <p>
          Avoid gradients behind the code and low contrast between the two colours. A gradient
          inside the modules is supported, but the panel tests both ends of it for contrast.
        </p>

        <h2>Pick the right surface</h2>
        <p>
          Matte paper scans better than gloss. A laminated sign under a downlight can throw glare
          straight into the camera. If the sign is outdoors, keep the code out of direct sun and
          make it larger than the indoor version.
        </p>
        <p>
          Place it where someone can stand square to it. A code on a curved surface or at a steep
          angle is harder to read, and a code behind glass adds a reflection.
        </p>

        <h2>Test the print, not the screen</h2>
        <p>
          Print one copy at 100% and scan it with two phones. Check the paper version at the distance
          people will actually use, not with the phone pressed against the page. If the print is
          being scaled by the printer dialog, turn that off: a code printed at 90% has thinner
          modules and a smaller quiet zone than the one you checked.
        </p>
        <p>
          Only then run the full batch. A failed print run is more expensive than one test sheet.
        </p>

        <div className="callout">
          <p>
            The checks panel measures the file. The test sheet measures the printer. Do both before
            a large order.
          </p>
        </div>

        <p>
          Next: <Link href="/guides/qr-code-with-a-logo">add a logo</Link> if the code needs a mark,
          or go back to <Link href="/guides/qr-code-for-a-link">making a link code</Link>.
        </p>
      </Article>
    </>
  );
}
