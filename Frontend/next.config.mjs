/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',   // needed for Docker production build
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // In Docker: frontend container talks to backend container via internal network
    const backendUrl = process.env.BACKEND_URL || 'http://backend:8000'
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
