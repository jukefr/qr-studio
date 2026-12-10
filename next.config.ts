import type { NextConfig } from 'next';

// The standalone server is only needed for the rsync deploy. Local builds
// stay normal so `next start` and the smoke test work as expected.
const standalone = process.env.BUILD_STANDALONE === '1';

const nextConfig: NextConfig = {
  ...(standalone ? { output: 'standalone' as const } : {}),
  agentRules: false,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // Two root layouts: English and every prefixed locale. Without this flag an
    // unmatched URL has no single layout to compose a 404 from and Next returns
    // its bare error shell with no `lang` on <html>.
    globalNotFound: true,
  },
};

export default nextConfig;
