// Prisma configuration for QuranLearn
// Docs: https://pris.ly/getting-started
import path from "node:path";
import { config } from "dotenv";

// Load .env.local explicitly — dotenv's default only reads .env
config({ path: path.resolve(process.cwd(), ".env.local") });

import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI (migrations) needs the DIRECT connection (port 5432).
    // pgbouncer (port 6543) does not support DDL statements.
    // Falls back to DATABASE_URL if DIRECT_URL is not set.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
