/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/trains", destination: "/booking?mode=trains", permanent: true },
      { source: "/buses", destination: "/booking?mode=buses", permanent: true },
      { source: "/cabs", destination: "/hire", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
