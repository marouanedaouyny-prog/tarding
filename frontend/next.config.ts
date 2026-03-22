import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
      },
      {
        source: "/posters/:path*",
        destination: "http://localhost:8000/posters/:path*",
      },
    ];
  },
};

export default nextConfig;
