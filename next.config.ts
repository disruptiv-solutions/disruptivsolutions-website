import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

import pages from "./ian-v2/routes.json";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/api/village/*': ['./public/village/0.webp'], '/api/ian-v2/**': ['./public/village/0.webp','./public/ian-v2/index.html'] },
  async rewrites() {
    const handlers = ["/api/session","/api/newsletter-signup","/api/register","/api/newsletter","/api/inquiry","/api/assessment","/api/supplier-kit","/api/cohort-signup","/api/intake","/api/feedback","/api/email-preferences","/api/newsletter-archive","/api/newsletter-archive/status","/api/daily-briefs","/api/launchbox-weekly","/api/resources","/api/activity","/api/generate-preview","/api/improve-prompt-section","/api/globe","/api/ornaments","/api/ornaments/magic","/api/transcribe-audio","/api/enhance-bio","/api/optimize-prompt","/launch-learn.ics","/robots.txt","/sitemap.xml"];
    return { beforeFiles: [
      ...Object.entries(pages).map(([source,file]) => ({ source, destination: '/ian-v2/'+file })),
      ...handlers.map(source => ({ source, destination: '/api/ian-v2'+source })),
      ...['village','wishes'].map(name=>({source:'/api/'+name+'/:item',destination:'/api/ian-v2/api/'+name+'/:item'})),
      ...['resources','notes','newsletter','brief','launchbox-weekly'].map(name=>({source:'/'+name+'/:item',destination:'/api/ian-v2/'+name+'/:item'})),
    ], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [{source:'/ian-v2/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
    {source:'/email-preferences',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
    {source:'/:path*',headers:[{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'}]},
    {
      source: '/card/sw.js',
      headers: [
        { key: 'Service-Worker-Allowed', value: '/card' },
        { key: 'Cache-Control', value: 'no-cache' },
      ],
    }];
  },
  async redirects() {
    return [
      {"source":"/newsletter","destination":"/newsletter-directory/subscribe","permanent":false},
      {"source":"/work/ai-for-business","destination":"/real-ai-app","permanent":false},
      {"source":"/work/real-ai-app","destination":"/real-ai-app","permanent":false},
      {"source":"/learn/workshop-resources","destination":"/workshop-resources","permanent":false},
      {"source":"/speaking/Ian-McDonald-Speaker-Kit.zip","destination":"/assets/Ian-McDonald-Speaker-Kit.zip","permanent":false},
      {"source":"/kit","destination":"/learn","permanent":false},
      {"source":"/kits","destination":"/learn","permanent":false},
      {"source":"/resources","destination":"/learn","permanent":false},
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
