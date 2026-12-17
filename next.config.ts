import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/api/village/*': ['./public/village/0.webp'] },
  async rewrites() {
    return [
      { source: '/play/dot-by-dot', destination: '/dot-by-dot/index.html' },
      { source: '/play/village', destination: '/village/index.html' },
      { source: '/play/radio', destination: '/radio/index.html' },
      { source: '/play/globe', destination: '/globe/index.html' },
      { source: '/play/ornaments', destination: '/ornaments/index.html' },
      { source: '/play/wishes', destination: '/wishes/index.html' },
      { source: '/card', destination: '/card/index.html' },
      { source: '/card/qr', destination: '/card/qr.html' },
    ];
  },
  async headers() {
    return [{
      source: '/card/sw.js',
      headers: [
        { key: 'Service-Worker-Allowed', value: '/card' },
        { key: 'Cache-Control', value: 'no-cache' },
      ],
    }];
  },
  async redirects() {
    return [
      {
        source: '/lead-finder',
        destination: '/learn/find-leads',
        permanent: true,
      },
      {
        source: '/kits/mbe',
        destination: '/learn/supplier-readiness-builder',
        permanent: false,
      },
      {
        source: '/kit/mbe',
        destination: '/learn/supplier-readiness-builder',
        permanent: false,
      },
      {
        source: '/kits/:slug*',
        destination: '/learn/:slug*',
        permanent: true,
      },
      // Keep the resource library out of the public site for now without
      // deleting its content or breaking direct workshop/class links.
      {
        source: '/resources',
        destination: '/',
        permanent: false,
      },
      // Short, say-out-loud vanity URLs for the HMSDC MBE Leadership Academy room.
      // Temporary so they can be repointed to a different kit for a future event.
      {
        source: '/hmsdc',
        destination: '/learn/supplier-readiness-builder',
        permanent: false,
      },
      // Preserve older singular kit links as well as the former /kits routes.
      {
        source: '/kit/:slug*',
        destination: '/learn/:slug*',
        permanent: true,
      },
    ];
  },
};

export default withBotId(nextConfig);
