import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  async rewrites() {
    return [{ source: "/:path*.md", destination: "/llms.mdx/:path*" }];
  },
  async redirects() {
    return [
      { source: "/journey", destination: "/", permanent: true },
      { source: "/experiences/flow", destination: "/work/interface-projects", permanent: true },
      { source: "/experiences/:slug", destination: "/work/:slug", permanent: true },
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
    ],
  },
};

export default nextConfig;
