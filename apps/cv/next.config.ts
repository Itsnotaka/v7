import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
  redirects: async () => [
    {
      source: "/work",
      destination: "/",
      permanent: true,
    },
  ],
};

export default nextConfig;
