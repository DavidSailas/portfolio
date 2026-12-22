import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.68.104"],
  // mysql2 must run as a normal Node package on the server.
  serverExternalPackages: ["mysql2"],
};

export default nextConfig;
