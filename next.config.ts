import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs from the pre-rebuild site. /about, /contact and /projects/* are
  // redirected by src/proxy.ts (they are known route names); this one isn't.
  async redirects() {
    return [{ source: "/what-we-do", destination: "/progetti", permanent: true }];
  },

  // Keep the admin panel out of search engines, even if a link to it leaks.
  async headers() {
    return [{ source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },

  experimental: {
    // Admin image uploads (resized in the browser to stay under 4 MB).
    serverActions: { bodySizeLimit: "5mb" },
  },

  images: {
    remotePatterns: [
      // Uploaded images (Vercel Blob).
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      // Sanity image CDN, until the migration in Step 3.
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
};

export default nextConfig;
