import { env } from "~/shared/env";
import { PrismaClient } from "~generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";

const createPrismaClient = () => {
  const url = env.DATABASE_URL;
  if (!url?.trim()) {
    throw new Error(
      "DATABASE_URL is missing. Add it to starter-code/.env and restart the dev server. See docs/DATABASE_SETUP.md"
    );
  }
  if (!url.startsWith("postgresql://") && !url.startsWith("postgres://")) {
    throw new Error(
      "DATABASE_URL must be a PostgreSQL URL (postgresql://user:password@host:port/database). Check starter-code/.env"
    );
  }
  const adapter = new PrismaPg({
    connectionString: url,
  });

  return new PrismaClient({
    adapter,
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
};

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: ReturnType<typeof createPrismaClient>;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = db;
