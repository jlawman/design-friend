/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'fal.media',
        pathname: '/files/**',
      },
      // Add this new pattern
      {
        protocol: 'https',
        hostname: 'design-friend.s3.eu-west-2.amazonaws.com',
        pathname: '/uploads/**',
      },
    ],
  },
};

export default nextConfig;
