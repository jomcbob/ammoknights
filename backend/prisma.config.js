import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",

  client: {
    output: "node_modules/.prisma/client",
  },

  migrations: {
    path: "prisma/migrations",
  },

  // Migrations need a direct connection: Neon's pooled ("-pooler") address can leave
  // migration locks stuck. The app itself keeps using DATABASE_URL (see lib/prisma.js).
  datasource: {
    url: process.env.DIRECT_DATABASE_URL || env("DATABASE_URL"),
  },
});
