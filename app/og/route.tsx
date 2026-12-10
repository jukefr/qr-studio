import { ImageResponse } from 'next/og';

import { site } from '@/site.config';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const palette = {
  paper: '#e5e1d7',
  ink: '#181614',
  ink2: '#35322e',
  pass1: '#17a8c2',
  pass2: '#f27a1d',
  mix: '#125e2a',
};

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') ?? site.tagline).slice(0, 110);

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
            <div
              style={{
                width: 48,
                height: 48,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 4,
                padding: 8,
                background: palette.ink,
              }}
            >
              {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, index) => (
                <div
                  key={index}
                  style={{
                    width: 8,
                    height: 8,
                    background: on
                      ? index % 2 === 0
                        ? palette.pass1
                        : palette.pass2
                      : 'transparent',
                  }}
                />
              ))}
            </div>
            <div
              style={{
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
              fontSize: title.length > 60 ? 52 : 66,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: -1.4,
              textTransform: 'uppercase',
              maxWidth: 1020,
              color: palette.ink,
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: `4px solid ${palette.ink}`,
              paddingTop: 22,
              fontSize: 24,
              fontWeight: 600,
              color: palette.ink2,
            }}
          >
            <div>{new URL(site.domain).host}</div>
            <div style={{ display: 'flex', height: 12 }}>
              <div style={{ width: 48, background: palette.pass1 }} />
              <div style={{ width: 12, background: palette.mix }} />
              <div style={{ width: 48, background: palette.pass2 }} />
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
