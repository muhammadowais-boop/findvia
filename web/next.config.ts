import type { NextConfig } from "next";

// FINDVIA_SHARE=1 builds the static, shareable copy (dashboard + website) into `out/`,
// using its own build folder so the running dev server is untouched.
const share = process.env.FINDVIA_SHARE === "1";
// FINDVIA_APP=website (the customer website's Vercel project): "/" opens the landing page instead of the dashboard.
const websiteOnly = process.env.FINDVIA_APP === "website";

const nextConfig: NextConfig = {
  // Hide the floating dev badge so the prototype reviews cleanly.
  devIndicators: false,
  ...(websiteOnly && !share ? { redirects: async () => [{ source: "/", destination: "/home", permanent: false }] } : {}),
  ...(share
    ? {
        output: "export" as const,
        trailingSlash: true,
        distDir: ".next-share",
        images: { unoptimized: true },
        // Placeholder base path, swapped at runtime for the folder the static copy is served from.
        basePath: process.env.FINDVIA_BASEPATH || undefined,
      }
    : {}),
};

export default nextConfig;
