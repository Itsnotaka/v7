import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  typedRoutes: true,
  async redirects() {
    return [
      {
        source: "/experiences/flow",
        destination: "/experiences/interface-projects",
        permanent: true,
      },
      {
        source: "/v3/projects",
        destination: "/v3/project",
        permanent: false,
      },
      {
        source: "/v3/photo",
        destination: "/v3/photos",
        permanent: false,
      },
    ];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "om32oh4l85.ufs.sh",
        pathname: "/f/**",
      },
      {
        protocol: "https",
        hostname: "i.scdn.co",
        pathname: "/image/**",
      },
    ],
  },
};

export default nextConfig;
