import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only use static export in production builds
  // In development, allow dynamic routes
  ...(process.env.NODE_ENV === "production" && { output: "export" }),
  images: {
    unoptimized: true,
  },
  // Disable API routes for static export
  // Note: API routes won't work with static export
};

export default nextConfig;

