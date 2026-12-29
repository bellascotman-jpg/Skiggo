import "server-only";

import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { PostgresDialect } from "kysely";
import { Pool } from "pg";
import { compare, hash } from "bcryptjs";

const productionOrigin = "https://skiggo.vercel.app";
const baseURL = process.env.BETTER_AUTH_URL || productionOrigin;
// Supabase's Vercel integration already provides POSTGRES_URL in Production.
// Prefer an explicitly configured DATABASE_URL, then the managed pooler URL.
const databaseUrl = process.env.SKIGGO_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || "postgresql://unconfigured:unconfigured@127.0.0.1:5432/unconfigured";
// Supabase's pooler presents a certificate chain that Node's default pg URL
// parser treats as verify-full for sslmode=require. Keep TLS encryption while
// applying libpq's documented "require" semantics (no CA verification).
const databaseConnectionString = (() => {
  const url = new URL(databaseUrl);
  url.searchParams.set("uselibpqcompat", "true");
  return url.toString();
})();

export const isBetterAuthConfigured = () => Boolean(
  (process.env.SKIGGO_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL) && process.env.BETTER_AUTH_SECRET
);

const pool = new Pool({
  connectionString: databaseConnectionString,
  max: 1,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 5_000,
});

export const auth = betterAuth({
  appName: "Skiggo",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET || `${crypto.randomUUID()}${crypto.randomUUID()}`,
  database: {
    dialect: new PostgresDialect({ pool }),
    type: "postgres",
    schemaName: "better_auth",
  },
  trustedOrigins: [
    productionOrigin,
    "https://skiggo-*.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    password: {
      // Supabase Auth stored bcrypt hashes. Keeping bcrypt verification lets
      // existing confirmed members sign in without resetting their passwords.
      hash: (password) => hash(password, 12),
      verify: ({ password, hash: passwordHash }) => compare(password, passwordHash),
    },
  },
  user: {
    additionalFields: {
      accountType: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
    },
  },
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const accountType = user.accountType === "provider" ? "provider" : "customer";
          await pool.query(
            `insert into public.profiles (id, full_name, account_type)
             values ($1::uuid, $2, $3)
             on conflict (id) do update
             set full_name = excluded.full_name,
                 account_type = excluded.account_type,
                 updated_at = now()`,
            [user.id, user.name, accountType],
          );
        },
      },
    },
  },
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: { alg: "ES256" },
      },
      jwt: {
        issuer: productionOrigin,
        audience: productionOrigin,
        definePayload: ({ user }) => ({
          role: "authenticated",
          account_type: user.accountType === "provider" ? "provider" : "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});

export { pool as authDatabasePool };
