/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  reactStrictMode: true,
  onDemandEntries: {
    maxInactiveAge: 10 * 60 * 1000,
    pagesBufferLength: 10,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '**', // This allows any HTTPS hostname
      },
      {
        protocol: 'http',
        hostname: '**', // This allows any HTTP hostname
      },
    ],
  },
  env: {
    SANITY_PROJECT_ID: 'dqyhuxze',
    SANITY_DATASET: 'production',
  },
}

export default nextConfig;