/** @type {import('next').NextConfig} */
const path = require('path');

module.exports = {
  // Transpile Clerk packages so Next's bundler resolves CommonJS/ESM entry points correctly
  transpilePackages: [
    '@clerk/nextjs',
    '@clerk/backend',
    '@clerk/shared'
  ],

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },

  poweredByHeader: false,

  async redirects() {
    return [
      { source: '/pathway', destination: '/careers', permanent: true },
      { source: '/solutions', destination: '/services', permanent: true },
      { source: '/solutions/:path*', destination: '/services', permanent: true },
    ];
  },

  async headers() {
    const security = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      // Conservative policy: blocks framing, plugins and form hijacking without risking Clerk or video embeds.
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
    ];
    return [
      { source: '/:path*', headers: security },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|gif|ico|mp4)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // Publication PDFs: the browser's PDF viewer must be allowed to render them.
      { source: '/publications/:file', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'" }] },
      // Uploaded files may never run scripts on our address.
      { source: '/media/:path*', headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'" }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ];
  },

  // Provide an (empty) Turbopack config to avoid the "webpack config with Turbopack" error.
  turbopack: {},

  // Webpack customizations: alias Clerk internal/shared paths to their dist outputs so
  // subpath imports like '@clerk/shared/browser' resolve to the package runtime files.
  webpack: (config, { webpack }) => {
    // Ensure config.resolve exists
    config.resolve = config.resolve || {};

    config.resolve.alias = Object.assign({}, config.resolve.alias || {}, {
      // Map the package root to the compiled runtime folder. This lets imports like
      // '@clerk/shared/browser' resolve to node_modules/@clerk/shared/dist/runtime/browser.js
      '@clerk/shared': path.resolve(__dirname, 'node_modules', '@clerk', 'shared', 'dist', 'runtime'),
      // Map backend to its dist so '@clerk/backend/internal' resolves correctly
      '@clerk/backend': path.resolve(__dirname, 'node_modules', '@clerk', 'backend', 'dist')
    });

    // Prefer .js when resolving package exports
    config.resolve.extensions = Array.from(new Set([...(config.resolve.extensions || []), '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx']));

    return config;
  }
};
