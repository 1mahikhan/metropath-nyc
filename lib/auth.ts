import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getDb } from "@/lib/db";
import { requireEnv } from "@/lib/env";

/**
 * Server-side account system: sign up, log in, and sessions, stored in Postgres through Prisma.
 * Built on first use, like the database client, so the build doesn't need the secret.
 */
function createAuth() {
  return betterAuth({
    secret: requireEnv("BETTER_AUTH_SECRET"),
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true },
  });
}

let auth: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  auth ??= createAuth();
  return auth;
}
