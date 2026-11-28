import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { guideBySlug, formatDate } from '@/lib/guides';
import { Article } from '@/components/article';
import { JsonLd } from '@/components/json-ld';

const guide = guideBySlug('qr-code-with-a-logo')!;

export const metadata = pageMetadata({
  title: `${guide.title} · ${site.name}`,
  description: guide.description,
  path: `/guides/${guide.slug}`,
  type: 'article',
});

export default function LogoGuide() {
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
          A logo in the middle of a QR code works because the format stores spare data for recovery.
          Cover too much of the pattern and a scanner has nothing left to read. The safe range is
          narrower than it looks.
        </p>

        <h2>How the recovery works</h2>
        <p>
          Error correction adds redundant data so a scanner can rebuild damaged modules. The four
          levels recover roughly 7%, 15%, 25% and 30% of the code. With a logo in place, the tool
          switches to H, the 30% level, when error correction is set to Auto.
        </p>
        <p>
          That 30% is a budget, not free space. It also has to cover print defects, glare and a
          camera at an angle. A logo that uses the whole budget leaves nothing for the real world.
        </p>

        <h2>Add the file</h2>
        <p>
          Open <strong>Style and size</strong>, then <strong>Choose image</strong>. PNG, JPEG, SVG
          and WebP are accepted, up to 4 MB. The file is read in your browser with the FileReader
          API and held in memory as a data URL. It is not uploaded, and it is not saved with your
          style preferences: reload the page and the logo is gone.
        </p>
        <p>
          A square image with a transparent background gives the cleanest result. The size slider
          runs from 10% to 25% of the code width.
        </p>

        <h2>Keep the logo small</h2>
        <p>
          The check panel calculates the covered area from the logo box and its shape. Above 15% it
          warns that the logo is large. Above 22% it reports an error and says to keep the logo under
          20%. Use the error as a hard stop and the warning as a reason to scan with more phones.
        </p>
        <p>
          The backing shape matters. A circle covers less than a square of the same width, so the
          same slider value is slightly safer with <strong>Circle backing</strong> than with{' '}
          <strong>Rounded backing</strong>. <strong>No backing</strong> leaves the modules visible
          behind the logo, which only works for a logo with a transparent background.
        </p>

        <h2>Contrast and the quiet zone</h2>
        <p>
          A logo does not excuse low contrast. Dark modules on a light background scan best. The
          panel tests both stops of a gradient against the background and reports an error under
          3:1 and a warning under 4.5:1.
        </p>
        <p>
          Keep the quiet zone at four modules. The slider goes to zero, and a code printed without
          that margin can fail even when the rest of the pattern is perfect. The check panel reports
          an error below two modules.
        </p>

        <h2>Test the export, not the preview</h2>
        <p>
          Download the PNG or SVG and open the downloaded file, then scan that. The preview and the
          export use the same scene, but scanning the file catches a wrong size choice. For print,
          take the SVG and check that the logo is embedded rather than linked.
        </p>
        <p>
          Scan with at least two phones, one held close and one at arm's length. If either hesitates,
          shrink the logo by a few percent and scan again.
        </p>

        <div className="callout">
          <p>
            The logo is decoration on top of a data format. If the code has to scan first time, use
            a smaller logo or none at all.
          </p>
        </div>

        <p>
          Next: <Link href="/guides/print-a-qr-code">print a QR code that scans</Link>, or go back to{' '}
          <Link href="/guides/qr-code-for-a-link">making a link code</Link>.
        </p>
      </Article>
    </>
  );
}
