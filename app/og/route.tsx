import { ImageResponse } from 'next/og';

import { site } from '@/site.config';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const palette = {
  paper: '#f4efe6',
  sheet: '#fcfaf5',
  ink: '#181512',
  muted: '#5c554d',
  rule: '#d8cfc2',
  accent: '#ef6c2f',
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
          padding: '64px 72px',
          borderTop: `10px solid ${palette.accent}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 3,
              padding: 7,
              background: palette.accent,
              borderRadius: 6,
              border: `2px solid ${palette.ink}`,
            }}
          >
            {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, index) => (
              <div
                key={index}
                style={{
                  width: 8,
                  height: 8,
                  background: on ? palette.ink : 'transparent',
                }}
              />
            ))}
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5 }}>{site.name}</div>
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: title.length > 60 ? 56 : 70,
            fontWeight: 600,
            lineHeight: 1.06,
            letterSpacing: -1.8,
            maxWidth: 980,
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
            borderTop: `1px solid ${palette.rule}`,
            paddingTop: 24,
            fontSize: 24,
            color: palette.muted,
          }}
        >
          <div>{new URL(site.domain).host}</div>
          <div style={{ width: 64, height: 6, background: palette.accent, borderRadius: 3 }} />
        </div>
      </div>
    ),
    size,
  );
}
