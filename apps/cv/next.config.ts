import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
  // Partial Prerendering model: everything without request data is baked into the
  // static shell at build time. The CV reads no request data, so the whole page is
  // prerendered and served from Vercel's CDN.
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // One small Tailwind stylesheet: ship it inside the HTML and skip the
    // render-blocking CSS request on first paint.
    inlineCss: true,
  },
  redirects: async () => [
    {
      source: "/work",
      destination: "/",
      permanent: true,
    },
  ],
};

export default nextConfig;
