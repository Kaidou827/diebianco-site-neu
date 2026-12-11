/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
    compress: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  transpilePackages: ['framer-motion'],

images: {
    domains: ['diebianco.de'],
    formats: ['image/webp', 'image/avif'],
    unoptimized: false,
  },

  // Video-Kalender des Teams (nicht öffentlich verlinkt, mit PIN): statische Seite unter /team/kalender
  async rewrites() {
    return [{ source: '/team/kalender', destination: '/team-kalender.html' }]
  },

  // Headers für bessere Performance und Sicherheit
  async headers() {
    return [
      {
        source: '/team/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/team-kalender.html',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ]
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },
}


export default nextConfig
