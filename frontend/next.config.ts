import type { NextConfig } from 'next';

// The browser talks to /api on this origin; Next proxies it to the NestJS backend.
const backend = process.env.BACKEND_URL ?? 'http://localhost:4000';

const config: NextConfig = {
  output: 'standalone',
  // Pin the root so a lockfile in a parent folder is never mistaken for the workspace root.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};

export default config;
