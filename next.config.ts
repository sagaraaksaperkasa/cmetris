import type { NextConfig } from "next";
import { isPreviewEnvironment } from "./src/config/environment";

const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "192.168.100.158")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  allowedDevOrigins: process.env.NODE_ENV === "development" ? allowedDevOrigins : [],
  images: {
    qualities: [75, 90],
  },
  async headers() {
    if (!isPreviewEnvironment()) return [];

    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
