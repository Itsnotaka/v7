import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  /** `/about.md` serves the Markdown twin of `/about` (see src/lib/llms.ts). */
  async rewrites() {
    return [{ source: "/:path*.md", destination: "/llms.mdx/:path*" }];
  },
  async redirects() {
    return [
      {
        source: "/experiences/flow",
        destination: "/experiences/interface-projects",
        permanent: true,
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
