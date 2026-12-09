import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs from the pre-rebuild site. /about, /contact and /projects/* are
  // redirected by src/proxy.ts (they are known route names); this one isn't.
  async redirects() {
    return [{ source: "/what-we-do", destination: "/progetti", permanent: true }];
  },

  // Sanity image CDN, until the migration in Step 3.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
