/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'images.unsplash.com', 'm.media-amazon.com'],
    unoptimized: true,
  },
}

module.exports = nextConfig