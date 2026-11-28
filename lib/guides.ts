export type Guide = {
  slug: string;
  title: string;
  description: string;
  minutes: number;
  date: string;
};

export const guides: Guide[] = [
  {
    slug: 'qr-code-for-a-link',
    title: 'Make a QR code for a link',
    description:
      'Point a phone at a link you can trust. How to enter the URL, check it before you share it, and avoid codes that break after printing.',
    minutes: 5,
    date: '2026-11-28',
  },
  {
    slug: 'wifi-qr-code',
    title: 'Make a Wi-Fi QR code',
    description:
      'Let guests join your network without typing a password. Set the SSID, security type and hidden flag, then weigh who can read the code.',
    minutes: 5,
    date: '2026-11-28',
  },
  {
    slug: 'qr-code-with-a-logo',
    title: 'Put a logo in a QR code',
    description:
      'Add a logo without breaking the scan. How error correction, logo size and the quiet zone interact, and what to check before exporting.',
    minutes: 6,
    date: '2026-11-28',
  },
  {
    slug: 'print-a-qr-code',
    title: 'Print a QR code that scans',
    description:
      'Choose SVG or PNG, size it for the distance people will scan from, and check contrast and quiet zone before the printer runs.',
    minutes: 6,
    date: '2026-11-28',
  },
];

export function guideBySlug(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
