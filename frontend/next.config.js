/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['i.ytimg.com', 'i.scdn.co', 'lh3.googleusercontent.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/brain/:path*',
        destination: 'http://localhost:8000/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
