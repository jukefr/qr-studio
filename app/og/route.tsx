import { readFileSync } from 'node:fs';
import path from 'node:path';

import { ImageResponse } from 'next/og';

import { site } from '@/site.config';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const palette = {
  paper: '#f5f8fb',
  ink: '#0d1117',
  ink2: '#282d35',
  pass1: '#55ccf8',
  pass2: '#f7a2b7',
  mix: '#4f7eaf',
};

const FONTS_DIR = path.join(process.cwd(), 'public', 'fonts');
let cachedFonts: { anybody: ArrayBuffer; archivo: ArrayBuffer } | null = null;

function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const toArrayBuffer = (buf: Buffer) =>
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  cachedFonts = {
    anybody: toArrayBuffer(readFileSync(path.join(FONTS_DIR, 'anybody-900-expanded.ttf'))),
    archivo: toArrayBuffer(readFileSync(path.join(FONTS_DIR, 'archivo-600.ttf'))),
  };
  return cachedFonts;
}

function isLatinText(text: string) {
  return !/[^\u0000-\u024F\u2000-\u206F\u20A0-\u20CF]/u.test(text);
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') ?? site.tagline).slice(0, 110);
  const useOverprintFonts = isLatinText(title);
  const loaded = useOverprintFonts ? loadFonts() : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: palette.paper,
          color: palette.ink,
          fontFamily: useOverprintFonts ? 'Archivo' : 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', width: '100%', height: 22 }}>
          <div style={{ flex: 7, background: palette.pass1 }} />
          <div style={{ width: 34, background: palette.mix }} />
          <div style={{ flex: 4, background: palette.pass2 }} />
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '52px 72px 56px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 64 64"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="64" height="64" fill={palette.paper} />
              <rect x="0" y="0" width="26" height="64" fill={palette.pass1} />
              <rect x="26" y="0" width="14" height="64" fill={palette.mix} />
              <rect x="40" y="0" width="24" height="64" fill={palette.pass2} />
              <rect
                x="2"
                y="2"
                width="60"
                height="60"
                fill="none"
                stroke={palette.ink}
                strokeWidth="4"
              />
              <path d="M12 12h14v14H12zM38 12h14v14H38zM12 38h14v14H12z" fill={palette.ink} />
              <path d="M16 16h6v6h-6zM42 16h6v6h-6zM16 42h6v6h-6z" fill={palette.paper} />
              <path d="M36 36h8v8h-8zM46 46h6v6h-6z" fill={palette.ink} />
            </svg>
            <div
              style={{
                fontFamily: useOverprintFonts ? 'Anybody' : 'sans-serif',
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: -0.5,
                textTransform: 'uppercase',
              }}
            >
              {site.name}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              fontFamily: useOverprintFonts ? 'Anybody' : 'sans-serif',
              fontSize: title.length > 56 ? 48 : 62,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: -1,
              textTransform: 'uppercase',
              maxWidth: 1056,
              color: palette.ink,
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              borderTop: `4px solid ${palette.ink}`,
              paddingTop: 22,
              fontSize: 24,
              fontWeight: 600,
              color: palette.ink2,
            }}
          >
            <div>{new URL(site.domain).host}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(loaded
        ? {
            fonts: [
              { name: 'Anybody', data: loaded.anybody, weight: 900, style: 'normal' as const },
              { name: 'Archivo', data: loaded.archivo, weight: 600, style: 'normal' as const },
            ],
          }
        : {}),
    },
  );
}
