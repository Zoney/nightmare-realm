// Kjører på app-serveren hos Hetzner bak Caddy, på https://nightmare-realm.zoney.no.
// Bygges som «standalone» (én node-prosess, se husken/workshop/apper/).

const csp = (skript) => [
  "default-src 'self'",
  `script-src 'self' ${skript}`,
  "connect-src 'self'",
  // Phaser henter bildene med XHR og viser dem fra blob:-adresser, og lager
  // standardteksturene sine fra data:-bilder. Lyden går via Web Audio (connect-src).
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "media-src 'self'",
  "frame-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
].join('; ');

const CSP = csp(`'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`);
// Puppy Jump 2 er en egen statisk side med WebAssembly og uten innebygde skript.
const CSP_PUPPY2 = csp("'wasm-unsafe-eval'");

/** @type {import('next').NextConfig} */
export default {
  output: 'standalone',
  poweredByHeader: false,
  rewrites: async () => [{ source: '/puppy2', destination: '/puppy2/index.html' }],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: CSP },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
      ],
    },
    { source: '/puppy2', headers: [{ key: 'Content-Security-Policy', value: CSP_PUPPY2 }] },
    { source: '/puppy2/index.html', headers: [{ key: 'Content-Security-Policy', value: CSP_PUPPY2 }] },
    {
      // Filnavnene har innholdet i navnet.
      source: '/puppy2/:fil(.+\\.[0-9a-f]{10}\\..+)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
    { source: '/hall/:fil*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
  ],
};
