import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder and optimize with AVIF/WebP.
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
    ],
  },
  async headers() {
    const privateNoStore = [
      {
        key: 'Cache-Control',
        value: 'private, no-store, no-cache, must-revalidate',
      },
    ];
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/admin/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/auth/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/leads/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/analytics/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/ai/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/media/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/v1/notifications/:path*',
        headers: privateNoStore,
      },
      {
        source: '/api/captcha',
        headers: privateNoStore,
      },
      {
        source: '/api/enquiries',
        headers: privateNoStore,
      },
      {
        source: '/api/assistant',
        headers: privateNoStore,
      },
    ];
  },
  productionBrowserSourceMaps: false,
  outputFileTracingExcludes: {
    '*': [
      'apps/**',
      'design/**',
      'infrastructure/**',
      '.data/**',
      'public/uploads/**',
      'node_modules/firebase-tools/**',
    ],
  },
  experimental: {
    webpackMemoryOptimizations: true,
    webpackBuildWorker: true,
    cpus: 1,
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 999,
  },
  serverExternalPackages: ['mongoose', 'bcryptjs'],
  transpilePackages: ['motion'],
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
