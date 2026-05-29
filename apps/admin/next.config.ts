import type { NextConfig } from "next";
import path from "path";

const sqlitePath = path
  .join(__dirname, "../../packages/database/prisma/data/jobbersoft.db")
  .replace(/\\/g, "/");

const nextConfig: NextConfig = {
  transpilePackages: ["@jobbersoft/database", "@jobbersoft/shared"],
  serverExternalPackages: ["zod"],
  outputFileTracingRoot: path.join(__dirname, "../.."),
  env: {
    DATABASE_URL: `file:${sqlitePath}`,
  },
};

export default nextConfig;
