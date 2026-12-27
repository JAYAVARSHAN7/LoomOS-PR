import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap(entries =>
    (entries ?? []).filter(entry => entry.family === "IPv4").map(entry => entry.address)
  ),
  serverExternalPackages: [
    "@neondatabase/serverless",
    "@prisma/adapter-neon",
    "ws",
  ],
};

export default nextConfig;
